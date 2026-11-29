export const builtInPages = [
  {title: 'Home', route: '/', id: 'site-page-home'},
  {title: 'About', route: '/about', id: 'site-page-about'},
  {title: 'Membership', route: '/membership', id: 'site-page-membership'},
  {title: 'Programs', route: '/programs', id: 'site-page-programs'},
  {title: 'Events', route: '/events', id: 'site-page-events'},
  {title: 'Resources', route: '/resources', id: 'site-page-resources'},
  {title: 'Tests Passed', route: '/tests-passed', id: 'site-page-tests-passed'},
  {title: 'Announcements', route: '/announcements', id: 'site-page-announcements'},
  {title: 'FAQs', route: '/faqs', id: 'site-page-faqs'},
  {title: 'Donate', route: '/donate', id: 'site-page-donate'},
  {title: 'Contact', route: '/contact', id: 'site-page-contact'},
  {title: 'SCSF Coaches', route: '/scsf-coaches', id: 'site-page-scsf-coaches'},
  {title: 'Newsletter Archive', route: '/the-inside-edge-newsletter-archive', id: 'site-page-newsletter-archive'},
]

export const pageImageRoutes = [
  '/',
  '/about',
  '/programs',
  '/resources',
  '/faqs',
  '/donate',
  '/contact',
  '/scsf-coaches',
  '/the-inside-edge-newsletter-archive',
]

export function isReservedPageSlug(slug: string) {
  return slug === 'studio' || slug === 'edit' || slug === 'home'
    || builtInPages.some(({route}) => route === `/${slug}`)
}
