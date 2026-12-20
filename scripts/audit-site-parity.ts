import {createClient} from '@sanity/client'
import {prepareSiteContentBackfill} from '../lib/site-content-backfill'
import {getSitePageDefaults} from '../lib/site-page-defaults'
import {siteSettingsDefaults} from '../lib/site-settings-defaults'
import {builtInPages} from '../lib/website-pages'
import type {SiteSettings} from '../lib/sanity.queries'

interface LinkCollector {
  on(selector: string, handler: {element(element: {getAttribute(name: string): string | null}): void}): LinkCollector
  transform(response: Response): Response
}
declare const HTMLRewriter: new () => LinkCollector

type StoredPage = {_id: string; route: string; editorialCopy?: Record<string, unknown>} & Record<string, unknown>
type WebsiteSnapshot = {pages: StoredPage[]; settings: SiteSettings | null; routes: string[]}

const token = process.env.SANITY_TOKEN
const client = createClient({
  token,
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'xi18pbe1',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2026-01-14',
  useCdn: false,
  perspective: 'published',
})

const origin = new URL(process.argv[2] || 'http://localhost:3000').origin
const backfill = await prepareSiteContentBackfill(client, Boolean(token))
const snapshot = await client.fetch<WebsiteSnapshot>(`{
  "pages": *[_type == "sitePage"],
  "settings": *[_id == "siteSettings"][0],
  "routes": [
    ...*[_type == "page" && defined(slug.current)]{"path": "/" + slug.current}.path,
    ...*[_type == "announcement" && defined(slug.current) && archived != true]{"path": "/announcements/" + slug.current}.path,
    ...*[_type == "event" && defined(slug.current)]{"path": "/events/" + slug.current}.path
  ]
}`)

const missingFields: string[] = []
let fields = 0

for (const page of builtInPages) {
  const record = snapshot.pages.find((doc) => doc._id === page.id)
  const defaults = getSitePageDefaults(page.route, page.title, snapshot.settings ?? {})
  for (const [name, expected] of Object.entries(defaults)) {
    if (name === 'editorialCopy') {
      for (const field of Object.keys(expected)) {
        fields++
        if (record?.editorialCopy?.[field] === undefined) missingFields.push(`${page.route}: ${name}.${field}`)
      }
    } else {
      fields++
      if (record?.[name] === undefined) missingFields.push(`${page.route}: ${name}`)
    }
  }
}

for (const field of Object.keys(siteSettingsDefaults)) {
  fields++
  if (!snapshot.settings || !Object.hasOwn(snapshot.settings, field)) missingFields.push(`Website Settings: ${field}`)
}

const paths = [...new Set([...builtInPages.map((page) => page.route), ...snapshot.routes])]
type PageResult = {status: number; links: string[]; anchors: Set<string>}
const pages = new Map<string, PageResult>()
const failures: string[] = []

async function inspect(path: string) {
  try {
    const response = await fetch(new URL(path, origin), {signal: AbortSignal.timeout(20_000)})
    const links: string[] = []
    const anchors = new Set<string>()
    if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
      const collect = new HTMLRewriter()
        .on('a[href]', {element(element) {
          const href = element.getAttribute('href')
          if (href) links.push(href)
        }})
        .on('[id]', {element(element) {
          const id = element.getAttribute('id')
          if (id) anchors.add(id)
        }})
      await collect.transform(response).text()
    } else {
      await response.body?.cancel()
    }
    pages.set(path, {status: response.status, links, anchors})
    if (!response.ok) failures.push(`${path} returned ${response.status}`)
  } catch (error) {
    failures.push(`${path}: ${error instanceof Error ? error.message : error}`)
  }
}

for (let offset = 0; offset < paths.length; offset += 8) {
  await Promise.all(paths.slice(offset, offset + 8).map(inspect))
}

const unlistedDestinations = new Set<string>()
for (const page of pages.values()) {
  for (const href of page.links) {
    if (href.startsWith('/api/')) unlistedDestinations.add(new URL(href, origin).pathname)
  }
}

await Promise.all([...unlistedDestinations].map(inspect))

const brokenLinks = new Map<string, string>()
for (const [source, page] of pages) {
  for (const href of page.links) {
    if (href === '#') continue
    let url: URL
    try {
      url = new URL(href, new URL(source, origin))
    } catch {
      continue
    }
    if (url.origin !== origin || url.pathname.startsWith('/studio') || url.pathname.endsWith('/studio')) continue
    const path = url.pathname.replace(/\/$/, '') || '/'
    const destination = pages.get(path)
    if (!destination && !/\.[a-z\d]+$/i.test(path)) {
      brokenLinks.set(path, source)
    } else if (destination && url.hash && !destination.anchors.has(decodeURIComponent(url.hash.slice(1)))) {
      brokenLinks.set(`${path}${url.hash}`, source)
    }
  }
}

console.log(`Checked ${fields} saved Sanity fields and ${paths.length} website routes at ${origin}.`)
console.log(`${missingFields.length} missing fields, ${failures.length} route failures, ${brokenLinks.size} broken internal destinations.`)
console.log(`${backfill.changes.length} documents with backfill candidates, ${backfill.blockers.length} content blockers.`)
for (const issue of [...missingFields, ...backfill.changes, ...backfill.blockers, ...failures]) console.log(issue)
for (const [destination, source] of brokenLinks) console.log(`${source} links to ${destination}`)
if (missingFields.length || backfill.changes.length || backfill.blockers.length || failures.length || brokenLinks.size) process.exitCode = 1
