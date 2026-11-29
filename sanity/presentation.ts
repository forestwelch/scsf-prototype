import {defineLocations, presentationTool} from 'sanity/presentation'
import {getPublicDocumentPath} from '@/lib/studio-public-page'
import {builtInPages, isReservedPageSlug} from '@/lib/website-pages'

function locations(type: string, fallbackTitle: string) {
  return defineLocations({
    select: {id: '_id', title: 'title', name: 'name', slug: 'slug', route: 'route', archived: 'archived'},
    resolve(document) {
      if (!document) return
      const href = getPublicDocumentPath(type, {
        ...document,
        _id: document.id?.replace(/^drafts\./, ''),
      }, document.route)
      const title = builtInPages.find((page) => page.route === document.route)?.title
        || document.title || document.name || fallbackTitle
      if (href) return {locations: [{title, href}]}
    },
  })
}

export const visualEditing = presentationTool({
  title: 'Visual editing',
  previewUrl: {
    previewMode: {enable: '/api/draft-mode/enable', shareAccess: false},
  },
  resolve: {
    mainDocuments: [
      ...builtInPages.map(({route}) => ({
        route,
        filter: '_type == "sitePage" && route == $route',
        params: {route},
      })),
      {route: '/events/:slug', filter: '_type == "event" && slug.current == $slug'},
      {route: '/announcements/:slug', filter: '_type == "announcement" && slug.current == $slug'},
      {
        route: '/:slug',
        resolve: ({params: {slug}}) => isReservedPageSlug(slug)
          ? undefined
          : {filter: '_type == "page" && slug.current == $slug'},
      },
    ],
    locations: {
      sitePage: locations('sitePage', 'Website page'),
      page: locations('page', 'Website page'),
      event: locations('event', 'Events'),
      announcement: locations('announcement', 'Announcements'),
      membershipCategory: locations('membershipCategory', 'Membership'),
      boardMember: locations('boardMember', 'About'),
      coach: locations('coach', 'Resources'),
      faq: locations('faq', 'FAQs'),
      testPassed: locations('testPassed', 'Tests Passed'),
      heroSlide: locations('heroSlide', 'Home'),
      navigation: locations('navigation', 'Website menu'),
      siteSettings: {locations: [
        {title: 'Header', href: '/#website-menu'},
        {title: 'Footer', href: '/#website-footer'},
      ]},
    },
  },
})
