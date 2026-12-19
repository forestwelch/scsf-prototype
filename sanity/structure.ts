import {AddIcon, CogIcon, DocumentIcon, UploadIcon} from '@sanity/icons'
import {map} from 'rxjs'
import type {ListItemBuilder, StructureResolver} from 'sanity/structure'
import {builtInPages} from '@/lib/website-pages'
import {websiteCollections} from '@/lib/website-collections'
import {fieldPaneId} from '@/lib/studio-field-pane'
import {navigationQuery, resolveNavHref, type NavItem, type NavLink} from '@/lib/website-navigation'
import {apiVersion} from './env'
import AddPagePane from './components/AddPagePane'
import ImportTestsPassedTool from './tools/importTestsPassed/ImportTestsPassedTool'

const sectionFields: Record<string, string> = {
  '/membership#join': 'membershipRenewalTitle',
  '/membership#conduct': 'membershipInfoSections',
  '/membership#skatesafe': 'membershipInfoSections',
  '/programs#teams': 'cardGroups.teams.cards',
  '/programs#competitions': 'editorialCopy.programsCompetitionsCompetitions',
  '/about#mission': 'aboutMissionHeading',
  '/about#members': 'aboutMembersHeading',
  '/about#programs': 'aboutProgramsHeading',
  '/about#history': 'aboutHistoryHeading',
  '/about#board': 'aboutBoardHeading',
}

type SiteMenu = {menu: {items?: NavItem[]} | null; customPages: Array<{_id: string; slug: string}>}

export const structure: StructureResolver = (S, {documentStore}) => {
  const collection = (type: string, title: string, id = type) =>
    S.listItem().id(id).title(title).child(S.documentTypeList(type).title(title).apiVersion(apiVersion))

  const menuDocument = S.document().schemaType('navigation').documentId('navigation').title('Website menu')
  const navigation = (title: string) => S.listItem().id('navigation').title(title).child(menuDocument)
  const group = (id: string, title: string, items: ListItemBuilder[]) =>
    S.listItem().id(id).title(title).child(S.list().title(title).items(items))
  const settings = S.document().schemaType('siteSettings').documentId('siteSettings').title('Header, footer, contact, social links & analytics')
  const contact = S.listItem().id('siteSettings').title('Header, footer, contact, social links & analytics').child(
    settings,
  )
  const contactRecipient = contact.title('Contact form recipient & social links')
  const testTools = [
    collection('testPassed', 'All test records').child(
      S.documentTypeList('testPassed').title('All test records').defaultOrdering([{field: 'uploadedAt', direction: 'desc'}]),
    ),
    ...[
      {title: 'Skating Skills', value: 'moves'},
      {title: 'Singles', value: 'freeskate'},
      {title: 'Dance', value: 'dance'},
    ].map(({title, value}) => S.listItem().id(value).title(title).child(
      S.documentTypeList('testPassed').title(title).apiVersion(apiVersion)
        .filter('_type == "testPassed" && testType == $testType').params({testType: value})
        .defaultOrdering([{field: 'uploadedAt', direction: 'desc'}]),
    )),
    S.listItem().title('Upload a spreadsheet').id('upload-spreadsheet').icon(UploadIcon).child(
      S.component(ImportTestsPassedTool).title('Upload test results'),
    ),
  ]
  const pageTools: Record<string, ListItemBuilder[]> = {
    '/': [
      S.listItem().id('heroSlide').title('Home page slides').child(
        S.documentTypeList('heroSlide').title('Home page slides').apiVersion(apiVersion).defaultOrdering([{field: 'order', direction: 'asc'}]),
      ),
    ],
    '/announcements': [collection('announcement', 'News posts')],
    '/events': [collection('event', 'Event listings')],
    '/membership': [collection('membershipCategory', 'Categories & fees')],
    '/about': [collection('boardMember', 'Board members'), contact],
    '/resources': [collection('coach', 'Coaches directory')],
    '/scsf-coaches': [collection('coach', 'Coaches directory')],
    '/faqs': [collection('faq', 'Questions & answers')],
    '/tests-passed': testTools,
    '/contact': [contactRecipient],
  }

  // Built-in pages folded under a related menu group instead of their own
  // top-level row. The public menu and URLs are unchanged; only the Studio
  // tree groups these editors with the page editors use.
  const foldedRoutes = new Set(['/faqs', '/scsf-coaches'])

  function builtInEditor(page: typeof builtInPages[number], title = page.title, id = page.id, field?: string) {
    return S.listItem().id(fieldPaneId(id, field)).title(title).child(
      S.document().schemaType('sitePage').documentId(page.id)
        .initialValueTemplate('sitePageWithRoute', {route: page.route, title: page.title})
        .title(page.title),
    )
  }

  const resourcesPage = builtInPages.find((page) => page.route === '/resources')!
  const faqsPage = builtInPages.find((page) => page.route === '/faqs')!
  const coachesPage = builtInPages.find((page) => page.route === '/scsf-coaches')!

  // FAQs page copy and the Questions & answers collection live together so an
  // editor reaches both from one place under About.
  const faqsEditor = group('faqs', 'FAQs', [
    builtInEditor(faqsPage, 'Page text & links'),
    collection('faq', 'Questions & answers'),
  ])

  // The About → SCSF Coaches item is the home for the shared coach directory.
  // It keeps the Resources section copy and the standalone Coaches page copy
  // as two clearly labeled destinations so editors do not confuse them.
  const coachesEditor = (id: string, title: string) => group(id, title, [
    collection('coach', 'Coaches directory', 'scsf-coaches-directory'),
    builtInEditor(resourcesPage, 'Resources section copy'),
    builtInEditor(coachesPage, 'Standalone Coaches page copy'),
  ])

  function pagesPane({menu, customPages}: SiteMenu) {
    const items = menu?.items ?? []
    const customPagesByPath = new Map(customPages.map(({_id, slug}) => [`/${slug}`, _id]))
    const navigationPaths = new Set<string>()

    function editor(link: NavLink, id: string, title = link.label) {
      const href = resolveNavHref(link)
      const [route, section] = href.startsWith('/') && !href.startsWith('//')
        ? href.split(/[?#]/)
        : []
      if (route) navigationPaths.add(route)
      const page = builtInPages.find((candidate) => candidate.route === route)
      if (page) {
        if (route === '/membership' && section === 'categories') {
          return group(id, title, [
            pageTools['/membership'][0],
            builtInEditor(page, 'Categories heading, intro & transfer fees', page.id, 'membershipCategoriesTitle'),
          ])
        }

        if (href === '/resources#coaches') return coachesEditor(id, title)
        const tools = !section || href === '/about#board' ? pageTools[route] : undefined
        const pageLabel = section ? 'Section text' : route === '/tests-passed' ? 'Tests Passed page text & links' : 'Page text & links'
        return tools
          ? group(id, title, [builtInEditor(page, pageLabel, page.id, sectionFields[href]), ...tools])
          : builtInEditor(page, title, id, sectionFields[href])
      }

      const customId = route && (link.linkType === 'page' ? link.page?._id : customPagesByPath.get(route))
      const document = customId ? S.document().schemaType('page').documentId(customId).title(title) : menuDocument
      return S.listItem().id(id).title(title).child(document)
    }

    const menuSections = items.map((item) => {
      const id = `menu-${item._key}`
      const children = item.highlightButton ? [] : item.children ?? []
      const samePage = children.some((child) => resolveNavHref(child) === resolveNavHref(item))
      // Folded routes (FAQs, standalone Coaches) are edited under About, so
      // skip them as their own links or top-level rows.
      const links = children
        .filter((child) => !foldedRoutes.has(resolveNavHref(child).split(/[?#]/)[0]))
        .map((child) => editor(child, `link-${child._key}`))
      const page = builtInPages.find((candidate) => candidate.route === resolveNavHref(item))
      if (page && foldedRoutes.has(page.route)) return null
      const isTestsGroup = page?.route === '/tests-passed'
        && children.some((child) => resolveNavHref(child) === '/tests-passed')
      const showTools = page && !isTestsGroup && !children.some((child) => {
        const href = resolveNavHref(child)
        return href === '/membership#categories' && page.route === '/membership'
          || href === '/about#board' && page.route === '/about'
      })
      if (page) navigationPaths.add(page.route)
      const primary = page && !isTestsGroup
        ? [builtInEditor(page, 'Page text & links')]
        : samePage ? [] : [editor(item, 'page', 'Page text & links')]
      const aboutExtras = page?.route === '/about'
        ? [
          ...(!children.some((child) => resolveNavHref(child) === '/resources#coaches')
            ? [coachesEditor('link-scsf-coaches', 'SCSF Coaches')]
            : []),
          faqsEditor,
        ]
        : []
      return S.listItem().id(id).title(item.label).child(S.list().title(item.label).items([
        ...primary,
        ...links,
        ...((showTools && pageTools[page.route]) || []),
        ...aboutExtras,
        S.divider(), navigation('Move submenu links'),
      ]))
    }).filter((section): section is NonNullable<typeof section> => section !== null)

    const home = builtInPages[0]
    const otherPages = builtInPages.filter(
      ({route}) => route !== '/' && !navigationPaths.has(route) && !foldedRoutes.has(route),
    )
    return S.list().title('Pages').id('website-pages').items([
      S.listItem().id('home').title('Home').child(S.list().title('Home').items([
        builtInEditor(home, 'Homepage text & links'),
        ...pageTools['/'],
        builtInEditor(home, 'Shortcuts below the slideshow', home.id, 'homeShortcuts'),
        builtInEditor(home, 'Button on every slide', home.id, 'homeSlideFallbackLabel'),
        S.listItem().id('home-news').title('Latest News').child(S.list().title('Latest News').items([
          builtInEditor(home, 'Section heading, link & empty text', home.id, 'homeNewsHeading'),
          collection('announcement', 'News posts'),
        ])),
        collection('event', 'Event listings'),
        builtInEditor(home, 'Upcoming Events heading', home.id, 'homeEventsHeading'),
        builtInEditor(home, 'Quick Links', home.id, 'homeQuickLinks'),
      ])),
      ...menuSections,
      S.divider(),
      collection('coach', 'Coaches directory', 'coaches-directory'),
      S.listItem().title('Add a page').id('add-page').icon(AddIcon).child(
        S.component(AddPagePane).title('Add a page'),
      ),
      S.listItem().id('other-pages').title('All custom pages').child(
        S.documentTypeList('page').title('All custom pages').apiVersion(apiVersion),
      ),
      S.listItem().id('built-in-pages').title('All built-in pages').child(
        S.list().title('All built-in pages').items(builtInPages.flatMap((page) => [
          builtInEditor(page),
          ...(page.route === '/contact' ? pageTools['/contact'] : []),
        ])),
      ),
      ...otherPages.map((page) => editor(
        {_key: page.id, label: page.title, linkType: 'custom', customPath: page.route}, page.id,
      )),
    ])
  }

  const query = `{
    "menu": ${navigationQuery},
    "customPages": *[_type == "page" && defined(slug.current)]{_id, "slug": slug.current}
  }`
  return S.list().title('Website editor').items([
    S.listItem().id('pages').title('Pages').icon(DocumentIcon).child(() =>
      documentStore.listenQuery(query, {}, {apiVersion, perspective: 'published'})
        .pipe(map(pagesPane)),
    ),
    S.listItem().id('websiteSettings').title('Website settings').icon(CogIcon).child(settings),
    navigation('Website menu'),
    group('collections', 'Content collections', Object.entries(websiteCollections).map(([type, title]) =>
      type === 'testPassed' ? group(type, title, testTools) : collection(type, title),
    )),
  ])
}
