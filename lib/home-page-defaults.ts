export const shortcutNames = ['membership', 'coaches', 'events', 'history'] as const
export type ShortcutName = typeof shortcutNames[number]
export type HomeShortcuts = Partial<Record<ShortcutName, {label?: string; href?: string; hidden?: boolean}>>

const homeShortcutDefaults = {
  membership: {label: 'Join or Renew', href: '/membership#join', hidden: false},
  coaches: {label: 'Find a Coach', href: '/resources#coaches', hidden: false},
  events: {label: 'Events', href: '/events', hidden: false},
  history: {label: 'Club History', href: '/about#history', hidden: false},
} satisfies HomeShortcuts

export const homePageDefaults = {
  homeShortcuts: homeShortcutDefaults,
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
    {_key: 'testing', label: 'View Test Schedule', description: 'Upcoming test sessions', imageUrl: '/images/quick-link-testing.svg', href: '/resources#testing'},
    {_key: 'coaches', label: 'Meet Our Coaches', description: 'Expert coaching team', imageUrl: '/images/quick-link-coaches.svg', href: '/resources#coaches'},
    {_key: 'competitions', label: 'Competition Calendar', description: 'Upcoming competitions', imageUrl: '/images/quick-link-competitions.svg', href: '/programs#competitions'},
    {_key: 'donate', label: 'Support the Club', description: 'Donate and volunteer', imageUrl: '/images/quick-link-donate.svg', href: '/donate'},
  ],
}
