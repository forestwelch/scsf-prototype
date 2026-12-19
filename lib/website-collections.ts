export const websiteCollections = {
  heroSlide: 'Homepage slides',
  announcement: 'News posts',
  event: 'Event listings',
  membershipCategory: 'Membership categories and fees',
  boardMember: 'Board members',
  coach: 'Coaches directory',
  faq: 'Frequently asked questions',
  testPassed: 'Tests passed',
}

type Collection = keyof typeof websiteCollections

export const pageCollections: Record<string, readonly Collection[]> = {
  '/': ['heroSlide', 'announcement', 'event'],
  '/about': ['boardMember'],
  '/announcements': ['announcement'],
  '/events': ['event'],
  '/faqs': ['faq'],
  '/membership': ['membershipCategory'],
  '/resources': ['coach'],
  '/scsf-coaches': ['coach'],
  '/tests-passed': ['testPassed'],
}
