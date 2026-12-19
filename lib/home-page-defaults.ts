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

// Existing home documents can use these until the board customizes a shortcut.
export const homeShortcuts = [
  {name: 'membership', label: 'Join or Renew', href: '/membership#join'},
  {name: 'coaches', label: 'Find a Coach', href: '/resources#coaches'},
  {name: 'events', label: 'Events', href: '/events'},
  {name: 'history', label: 'Club History', href: '/about#history'},
] as const

export type ShortcutName = typeof homeShortcuts[number]['name']
export type HomeShortcuts = Partial<Record<ShortcutName, {label?: string; href?: string; hidden?: boolean}>>
