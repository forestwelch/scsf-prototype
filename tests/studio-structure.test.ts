import {describe, expect, test} from 'bun:test'
import {of} from 'rxjs'

process.env.NEXT_PUBLIC_SANITY_DATASET ??= 'test'
process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ??= 'test'

const {structure} = await import('../sanity/structure')
const {builtInPages} = await import('../lib/website-pages')

type Node = {
  id?: string
  title?: string
  kind: string
  items: Node[]
  child?: Node
}

const RAW = Symbol('raw')

function makeBuilder() {
  const node = (kind: string): Node => ({kind, items: []})

  function chain(target: Node, method: string): unknown {
    return (...args: unknown[]) => {
      if (method === 'id') target.id = args[0] as string
      else if (method === 'title') target.title = args[0] as string
      else if (method === 'items') target.items = args[0] as Node[]
      else if (method === 'child') target.child = resolveChild(args[0])
      return proxy(target)
    }
  }

  // Sanity passes child panes as a thunk that may return an observable. Resolve
  // it synchronously so the test can walk the fully built tree.
  function resolveChild(value: unknown): unknown {
    const produced = typeof value === 'function' ? (value as () => unknown)() : value
    if (produced && typeof (produced as {subscribe?: unknown}).subscribe === 'function') {
      let result: unknown
      ;(produced as {subscribe: (fn: (v: unknown) => void) => {unsubscribe: () => void}})
        .subscribe((v) => { result = v })
      return result
    }
    return produced
  }

  function proxy(target: Node): unknown {
    return new Proxy({}, {
      get(_t, method: string | symbol) {
        if (method === RAW) return target
        if (method === 'then' || method === 'subscribe') return undefined
        return chain(target, method as string)
      },
    })
  }

  const S = {
    listItem: () => proxy(node('listItem')),
    list: () => proxy(node('list')),
    document: () => proxy(node('document')),
    documentTypeList: () => proxy(node('documentTypeList')),
    component: () => proxy(node('component')),
    divider: () => proxy(node('divider')),
  }

  return {S, node}
}

function raw(value: unknown): Node | undefined {
  return value ? (value as Record<symbol, Node>)[RAW] : undefined
}

function collect(value: unknown, out: Node[] = []): Node[] {
  const node = raw(value)
  if (!node) return out
  out.push(node)
  if (node.child) collect(node.child, out)
  for (const item of node.items) collect(item, out)
  return out
}

function buildTree(menu: unknown, customPages: unknown[] = []) {
  const {S} = makeBuilder()
  const documentStore = {
    listenQuery: () => of({menu, customPages}),
  }
  const root = structure(S as never, {documentStore} as never)
  return collect(root)
}

const aboutMenu = {
  items: [
    {_key: 'about', label: 'About', linkType: 'custom', customPath: '/about', children: [
      {_key: 'mission', label: 'Our Mission', linkType: 'custom', customPath: '/about#mission'},
      {_key: 'coaches', label: 'SCSF Coaches', linkType: 'custom', customPath: '/resources#coaches'},
    ]},
  ],
}

describe('STUDIO-03 Studio tree grouping', () => {
  test('folds FAQs under About with page copy and Q&A together', () => {
    const nodes = buildTree(aboutMenu)
    const faqs = nodes.find((n) => n.id === 'faqs')
    expect(faqs).toBeDefined()
    const faqsChildren = collect(faqs?.child).map((n) => n.title)
    expect(faqsChildren).toContain('Page text & links')
    expect(faqsChildren).toContain('Questions & answers')
  })

  test('folds the Coaches directory under About with two distinct page-copy destinations', () => {
    const nodes = buildTree(aboutMenu)
    const coaches = nodes.find((n) => n.id === 'link-coaches')
    expect(coaches).toBeDefined()
    const titles = collect(coaches?.child).map((n) => n.title)
    expect(titles).toContain('Coaches directory')
    expect(titles).toContain('Resources section copy')
    expect(titles).toContain('Standalone Coaches page copy')
  })

  test('does not render FAQs or standalone Coaches as their own top-level menu rows', () => {
    const nodes = buildTree(aboutMenu)
    const sectionIds = nodes.filter((n) => n.kind === 'listItem' && n.id?.startsWith('menu-')).map((n) => n.id)
    expect(sectionIds).not.toContain('menu-faqs')
    expect(sectionIds).not.toContain('menu-scsf-coaches')
    // The loose fallback rows at the bottom must not duplicate the folded pages.
    const pagesList = nodes.find((n) => n.id === 'website-pages')
    const topLevelIds = (pagesList?.items ?? []).map((item) => raw(item)?.id)
    expect(topLevelIds).not.toContain('site-page-faqs')
    expect(topLevelIds).not.toContain('site-page-scsf-coaches')
  })

  test('keeps the All built-in pages fallback index', () => {
    const nodes = buildTree(aboutMenu)
    const fallback = nodes.find((n) => n.id === 'built-in-pages')
    expect(fallback).toBeDefined()
    const titles = collect(fallback?.child).map((n) => n.title)
    for (const page of builtInPages) expect(titles).toContain(page.title)
  })

  test('exposes the shared slide button editors as field panes under Home', () => {
    const nodes = buildTree(aboutMenu)
    expect(nodes.some(({id}) => id === 'site-page-home-field-homeSlideFallbackLabel')).toBe(true)
    expect(nodes.some(({id}) => id === 'site-page-home-field-homeEventsHeading')).toBe(true)
    expect(nodes.some(({id}) => id === 'site-page-home-field-homeShortcuts')).toBe(true)
    expect(nodes.some(({id}) => id === 'site-page-home-field-homeQuickLinks')).toBe(true)
  })
})

describe('STUDIO-04 Tests group dedup', () => {
  const testsMenu = {
    items: [
      {
        _key: 'tests',
        label: 'Tests',
        linkType: 'custom',
        customPath: '/tests-passed',
        children: [
          {_key: 'tests-passed', label: 'Tests Passed', linkType: 'custom', customPath: '/tests-passed'},
          {_key: 'resources', label: 'Resources', linkType: 'custom', customPath: '/resources'},
        ],
      },
    ],
  }

  function sectionItems(node: Node | undefined): Node[] {
    const child = raw(node?.child)
    return child?.items ?? []
  }

  function titlesOf(node: Node | undefined): string[] {
    return sectionItems(node).map((item) => raw(item)?.title).filter((t): t is string => !!t)
  }

  test('keeps Tests as a group with only its submenu links: no page copy, no test tools', () => {
    const nodes = buildTree(testsMenu)
    const tests = nodes.find((n) => n.id === 'menu-tests')
    expect(tests).toBeDefined()
    const titles = titlesOf(tests)
    expect(titles).toContain('Tests Passed')
    expect(titles).toContain('Resources')
    expect(titles).not.toContain('Page text & links')
    expect(titles).not.toContain('Tests Passed page text & links')
    expect(titles).not.toContain('All test records')
    expect(titles).not.toContain('Skating Skills')
    expect(titles).not.toContain('Singles')
    expect(titles).not.toContain('Dance')
    expect(titles).not.toContain('Upload a spreadsheet')
  })

  test('renders Tests Passed page copy once, targeting site-page-tests-passed, with one set of tools', () => {
    const nodes = buildTree(testsMenu)
    const child = nodes.find((n) => n.id === 'link-tests-passed')
    expect(child).toBeDefined()
    const titles = titlesOf(child)
    expect(titles.filter((t) => t === 'Tests Passed page text & links')).toHaveLength(1)
    expect(titles.filter((t) => t === 'All test records')).toHaveLength(1)
    expect(titles.filter((t) => t === 'Skating Skills')).toHaveLength(1)
    expect(titles.filter((t) => t === 'Singles')).toHaveLength(1)
    expect(titles.filter((t) => t === 'Dance')).toHaveLength(1)
    expect(titles.filter((t) => t === 'Upload a spreadsheet')).toHaveLength(1)
    const pageCopy = sectionItems(child).find((n) => raw(n)?.title === 'Tests Passed page text & links')
    expect(raw(pageCopy)?.id).toBe('site-page-tests-passed')
  })
})

describe('STUDIO-11 Image library as the single image tool', () => {
  test('removes the Images in use entry from the Studio root navigation', () => {
    const nodes = buildTree(aboutMenu)
    const imagesInUse = nodes.find((n) => n.kind === 'listItem' && n.id === 'images-in-use')
    expect(imagesInUse).toBeUndefined()
  })

  test('keeps Website settings entry on the Studio root', () => {
    const nodes = buildTree(aboutMenu)
    const settings = nodes.find((n) => n.kind === 'listItem' && n.id === 'websiteSettings')
    expect(settings).toBeDefined()
  })
})
test('Studio exposes page collections and menu controls independent of the public menu', async () => {
  const {pageCollections} = await import('../lib/website-collections')
  const nodes = buildTree(null)
  const collections = nodes.find((item) => item.id === 'collections')
  const links = collect(collections?.child).map((item) => item.id)
  for (const collection of new Set(Object.values(pageCollections).flat())) {
    expect(links).toContain(collection)
  }
  expect(links).toContain('upload-spreadsheet')
  expect(nodes.some(({id, title}) => id === 'navigation' && title === 'Website menu')).toBe(true)
})

test('a replacement home page exposes its heading and introduction in Studio', async () => {
  const {default: sitePage} = await import('../sanity/schemaTypes/sitePage')
  for (const name of ['title', 'description']) {
    const control = sitePage.fields?.find((field) => field.name === name)
    expect(typeof control?.hidden).toBe('function')
    if (typeof control?.hidden !== 'function') throw new Error(`Missing ${name} visibility rule`)
    const defaultHome = {_type: 'sitePage', _id: 'site-page-home', route: '/'}
    expect(control.hidden({document: defaultHome})).toBe(true)
    expect(control.hidden({document: {...defaultHome, useCustomContent: true}})).toBe(false)
    expect(control.hidden({document: {...defaultHome, route: '/about'}})).toBe(false)
  }
})
