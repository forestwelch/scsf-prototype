import type {PortableTextBlock} from '@portabletext/types'
import type {SanityImage} from './sanity.queries'
import {getTeamCallouts} from './page-layout'
import {supportImages} from './site-images'

export const cardGroups = {
  teams: {route: '/programs', title: 'Teams', display: 'banner', heading: true},
  skateSf: {route: '/programs', title: 'Skate SF', display: 'feature', heading: false},
  testTypes: {route: '/programs', title: 'Test disciplines', display: 'compact', heading: false},
  support: {route: '/resources', title: 'Support programs', display: 'plain', heading: true},
} as const

export type CardGroupId = keyof typeof cardGroups
export type CardTone = 'blue' | 'gold' | 'orange' | 'navy'
export type ContentCard = {
  _type: 'contentCard'
  _key: string
  title?: string
  subtitle?: string
  image?: SanityImage
  currentImageUrl?: string
  tone?: CardTone
  body?: PortableTextBlock[]
  callout?: PortableTextBlock[]
  action?: {label?: string; url?: string}
}
export type ContentCardGroup = {heading?: string; cards?: ContentCard[]}
export type ContentCardGroups = Partial<Record<CardGroupId, ContentCardGroup>>
type LegacyCardData = {
  programsCallouts?: Partial<ReturnType<typeof getTeamCallouts>>
  resourcesCardImages?: Partial<Record<keyof typeof supportImages, SanityImage>>
}

function paragraphs(...values: (string | undefined)[]): PortableTextBlock[] {
  return values.flatMap((value, index) => value ? [{
    _type: 'block',
    _key: `paragraph-${index}`,
    style: 'normal',
    markDefs: [],
    children: [{_type: 'span', _key: 'text', marks: [], text: value}],
  }] : [])
}

export function legacyCardGroups(route: string, copy: Record<string, string>, data: LegacyCardData = {}): ContentCardGroups {
  if (route === '/resources') {
    return {support: {
      heading: copy.supportSupportPrograms,
      cards: [
        {
          _type: 'contentCard', _key: 'financialAssistance', title: copy.supportFinancialAssistance,
          body: paragraphs(copy.supportScsfOffersNeedBasedFinancial),
          image: data.resourcesCardImages?.financialAssistance,
          currentImageUrl: supportImages.financialAssistance.url,
        },
        {
          _type: 'contentCard', _key: 'volunteer', title: copy.supportVolunteerOpportunities,
          body: paragraphs(copy.supportHelpAtEventsOnCommittees),
          image: data.resourcesCardImages?.volunteer,
          currentImageUrl: supportImages.volunteer.url,
        },
      ],
    }}
  }
  if (route !== '/programs') return {}

  const callouts = data.programsCallouts ?? getTeamCallouts(copy)
  const tones: CardTone[] = ['blue', 'gold', 'orange', 'navy']
  return {
    teams: {
      heading: copy.teamsTeams,
      cards: [
        {
          _type: 'contentCard', _key: 'iceTheatre', title: copy.teamsScsfIceTheatre,
          subtitle: copy.teamsPerformanceTeam, tone: 'blue', currentImageUrl: '/images/ice-theatre.svg',
          body: paragraphs(copy.teamsIceTheatreCombinesTheArtistry, copy.teamsOpenToSkatersWithA),
          callout: callouts.iceTheatre,
        },
        {
          _type: 'contentCard', _key: 'tremors', title: copy.teamsTremors,
          subtitle: copy.teamsJuniorPerformanceTeam, tone: 'gold', currentImageUrl: '/images/tremors.svg',
          body: paragraphs(copy.teamsTremorsIsScsfSJunior, copy.teamsTremorsSkatersParticipateInThe),
          callout: callouts.tremors,
        },
      ],
    },
    skateSf: {
      cards: [{
        _type: 'contentCard', _key: 'skateSf', title: copy.competitionsSkateSf,
        subtitle: copy.competitionsScsfSAnnualCompetition, currentImageUrl: '/images/skate-sf.svg',
        body: paragraphs(copy.competitionsSkateSfIsTheSkating, copy.competitionsTheCompetitionIsAHighlight),
        action: {
          label: copy.competitionsCheckEventsForRegistrationDates,
          url: copy.competitionsCheckEventsForRegistrationDatesLink,
        },
      }],
    },
    testTypes: {
      cards: tones.map((tone, index) => ({
        _type: 'contentCard', _key: `discipline-${index + 1}`, tone,
        title: copy[`testType${index + 1}Title`],
        body: paragraphs(copy[`testType${index + 1}Description`]),
      })),
    },
  }
}

export function isLegacyCardField(route: string, field: string) {
  if (route === '/resources') return field.startsWith('support') && !field.startsWith('supportShortcut')
  if (route !== '/programs') return false
  return /^teams(?!Shortcut)|^testType\d|^(iceTheatreAuditionInfo|tremorsEligibilityInfo)$/.test(field)
    || /^competitions(SkateSf|ScsfSAnnualCompetition|TheCompetitionIsAHighlight|CheckEventsForRegistrationDates)/.test(field)
}
