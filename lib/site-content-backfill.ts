import type {SanityClient} from '@sanity/client'
import type {SitePage, SiteSettings} from './sanity.queries'
import {legacyCardGroups} from './content-cards'
import {getPageEditorialCopy} from './page-editorial-copy'
import {getSitePageDefaults} from './site-page-defaults'
import {siteSettingsDefaults} from './site-settings-defaults'
import {builtInPages} from './website-pages'

type StoredDocument = {
  _id: string
  _rev: string
  _type: string
  route?: string
  editorialCopy?: Record<string, unknown>
} & Pick<SitePage, 'programsCallouts' | 'resourcesCardImages'> & Record<string, unknown>

export async function prepareSiteContentBackfill(client: SanityClient, seeDrafts: boolean) {
  const {documents, settings} = await client.fetch<{documents: StoredDocument[]; settings: SiteSettings | null}>(`{
    "settings": *[_id == "siteSettings"][0],
    "documents": *[_type in ["sitePage", "siteSettings"]]
  }`, {}, {perspective: seeDrafts ? 'raw' : 'published'})
  const transaction = client.transaction()
  const changes: string[] = []
  const blockers: string[] = []
  const publishedSettings = documents.find((doc) => doc._id === 'siteSettings')
  const draftSettings = documents.find((doc) => doc._id === 'drafts.siteSettings')

  function fill(document: StoredDocument, defaults: Record<string, unknown>, title: string) {
    const missing = Object.fromEntries(Object.entries(defaults).filter(([key]) => document[key] === undefined))
    if (document.editorialCopy && defaults.editorialCopy) {
      for (const [key, value] of Object.entries(defaults.editorialCopy)) {
        if (document.editorialCopy[key] === undefined) missing[`editorialCopy.${key}`] = value
      }
    }
    if (missing.cardGroups && document.route) {
      const copy = getPageEditorialCopy(document.route, {
        ...defaults.editorialCopy as Record<string, string>,
        ...document.editorialCopy as Record<string, string>,
      })
      missing.cardGroups = legacyCardGroups(document.route, copy, document)
    }
    if (Object.keys(missing).length) {
      transaction.patch(document._id, (patch) => patch.ifRevisionId(document._rev).setIfMissing(missing))
      changes.push(`${title}: fill ${Object.keys(missing).length} missing fields`)
    }
  }

  function publishedValues(document: StoredDocument | undefined, defaults: Record<string, unknown>) {
    if (!document) return defaults
    return {
      ...Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, document[key] ?? value])),
      ...(typeof defaults.editorialCopy === 'object' && defaults.editorialCopy
        ? {editorialCopy: {...defaults.editorialCopy, ...document.editorialCopy}} : {}),
    }
  }

  const hasRelease = (id: string) => documents.some((doc) =>
    doc._id.startsWith('versions.') && doc._id.endsWith(`.${id}`),
  )
  const isPublishedId = (id: string) => !id.startsWith('drafts.') && !id.startsWith('versions.')

  for (const page of builtInPages) {
    if (hasRelease(page.id) || documents.some((doc) =>
      doc.route === page.route && isPublishedId(doc._id) && doc._id !== page.id,
    )) {
      blockers.push(`${page.title}: review its release or duplicate document`)
      continue
    }

    const published = documents.find((doc) => doc._id === page.id)
    const draft = documents.find((doc) => doc._id === `drafts.${page.id}`)
    const defaults = getSitePageDefaults(page.route, page.title, settings ?? undefined)
    if (published) {
      fill(published, defaults, page.title)
    } else {
      transaction.create({_id: page.id, _type: 'sitePage', ...defaults})
      changes.push(`${page.title}: save current website content`)
    }
    if (draft) fill(draft, publishedValues(published, defaults), `${page.title} draft`)
  }

  if (hasRelease('siteSettings') || documents.some((doc) =>
    doc._type === 'siteSettings' && isPublishedId(doc._id) && doc._id !== 'siteSettings',
  )) {
    blockers.push('Website Settings: review its release or duplicate document')
  } else {
    if (publishedSettings) {
      fill(publishedSettings, siteSettingsDefaults, 'Website Settings')
    } else {
      transaction.create({_id: 'siteSettings', _type: 'siteSettings', ...siteSettingsDefaults})
      changes.push('Website Settings: save current website values')
    }
    if (draftSettings) fill(draftSettings, publishedValues(publishedSettings, siteSettingsDefaults), 'Website Settings draft')
  }

  return {
    changes,
    blockers,
    async apply() {
      if (!seeDrafts) throw new Error('Check drafts and releases before applying.')
      if (blockers.length) throw new Error('Resolve the listed releases or duplicate documents first.')
      if (changes.length > 0) await transaction.commit({visibility: 'sync'})
    },
  }
}
