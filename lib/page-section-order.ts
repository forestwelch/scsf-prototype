export const pageSectionGroups = [
  {
    route: '/', field: 'homeSectionOrder', sections: [
      ['news', 'Latest news'], ['events', 'Upcoming events'], ['quickLinks', 'Quick links'],
    ],
  },
  {
    route: '/membership', field: 'membershipSectionOrder', sections: [
      ['join', 'Join or renew'], ['categories', 'Membership categories'],
      ['policies', 'Volunteer, conduct and safety'], ['contact', 'Questions about membership'],
    ],
  },
  {
    route: '/programs', field: 'programsSectionOrder', sections: [
      ['teams', 'Teams'], ['tests', 'Testing'], ['competitions', 'Competitions'],
    ],
  },
  {
    route: '/resources', field: 'resourcesSectionOrder', sections: [
      ['support', 'Club support'], ['competition', 'Competition resources'],
      ['testing', 'Testing'], ['coaches', 'Coaches'], ['ice-time', 'Ice time'], ['jackets', 'Club jackets'],
    ],
  },
] as const
