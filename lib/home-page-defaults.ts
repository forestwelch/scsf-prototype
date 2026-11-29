export const homePageDefaults = {
  homeSlideFallbackLabel: 'Join the Club',
  homeSlideFallbackUrl: '/membership',
  homeSlidesLabel: 'Hero image carousel',
  homePreviousSlideLabel: 'Previous slide',
  homeNextSlideLabel: 'Next slide',
  homeSlideLabel: 'Go to slide',
  homeNewsHeading: 'Latest News',
  homeNewsLinkLabel: 'View All →',
  homeNewsLinkUrl: '/announcements',
  homeNewsEmptyText: 'No announcements yet. Check back soon!',
  homeEventsHeading: 'Upcoming Events',
  homeQuickLinksHeading: 'Quick Links',
  homeQuickLinks: [
    {_key: 'testing', label: 'View Test Schedule', description: 'Upcoming test sessions', href: '/resources#testing'},
    {_key: 'coaches', label: 'Meet Our Coaches', description: 'Expert coaching team', href: '/resources#coaches'},
    {_key: 'competitions', label: 'Competition Calendar', description: 'Upcoming competitions', href: '/programs#competitions'},
    {_key: 'donate', label: 'Support the Club', description: 'Donate and volunteer', href: '/donate'},
  ],
}

export const quickLinkIcons: Record<string, {url: string; blue: boolean}> = {
  testing: {url: '/images/quick-link-testing.svg', blue: false},
  coaches: {url: '/images/quick-link-coaches.svg', blue: true},
  competitions: {url: '/images/quick-link-competitions.svg', blue: false},
  donate: {url: '/images/quick-link-donate.svg', blue: true},
}
