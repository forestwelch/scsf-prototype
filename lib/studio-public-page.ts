import {builtInPages, isReservedPageSlug} from './website-pages'

const collectionPages: Record<string, string> = {
  navigation: '/#website-menu',
  heroSlide: '/#home-slides',
  membershipCategory: '/membership#categories',
  boardMember: '/about#board',
  coach: '/resources#coaches',
  faq: '/faqs',
  testPassed: '/tests-passed#test-records',
}

const recordAnchors: Record<string, string> = {
  membershipCategory: '/membership#membership-category-',
  boardMember: '/about#board-member-',
  coach: '/resources#coach-',
}

export function getDocumentSlug(document: unknown) {
  if (!document || typeof document !== 'object' || !('slug' in document)) return null
  const {slug} = document
  return slug && typeof slug === 'object' && 'current' in slug &&
    typeof slug.current === 'string' && slug.current.trim()
    ? slug.current
    : null
}

export function getPublicDocumentPath(type: string, published: unknown, route?: unknown) {
  if (type === 'sitePage') return builtInPages.find((page) => page.route === route)?.route ?? null

  const slug = getDocumentSlug(published)
  if (type === 'page') return slug && !isReservedPageSlug(slug) ? `/${encodeURIComponent(slug)}` : null
  if (type === 'event') return slug ? `/events/${encodeURIComponent(slug)}` : '/events'
  if (type === 'announcement') {
    const archived = published && typeof published === 'object' && 'archived' in published && published.archived === true
    return slug && !archived ? `/announcements/${encodeURIComponent(slug)}` : '/announcements'
  }
  if (Object.hasOwn(recordAnchors, type) && published && typeof published === 'object'
      && '_id' in published && typeof published._id === 'string') {
    return `${recordAnchors[type]}${encodeURIComponent(published._id)}`
  }
  return Object.hasOwn(collectionPages, type) ? collectionPages[type] : null
}
