import type {PortableTextBlock} from '@portabletext/types'
import type {SanityImage} from './sanity.queries'

export const aboutSections = [
  {value: 'mission', title: 'Mission'},
  {value: 'members', title: 'Our Members'},
  {value: 'programs', title: 'Programs'},
  {value: 'history', title: 'Club History'},
  {value: 'board', title: 'Board & Contacts'},
] as const

export type AboutSectionId = typeof aboutSections[number]['value']

export type AboutPageSection =
  | {_type: 'aboutSection'; _key: string; section: AboutSectionId}
  | (SanityImage & {_key: string; caption?: string})
  | {_type: 'pageTextSection'; _key: string; heading?: string; body?: PortableTextBlock[]}

export const defaultAboutLayout: AboutPageSection[] = aboutSections.map(({value}) => ({
  _type: 'aboutSection',
  _key: value,
  section: value,
}))

export function getTeamCallouts(copy: Record<string, string>): Record<'iceTheatre' | 'tremors', PortableTextBlock[]> {
  function block(lead?: string, message?: string): PortableTextBlock[] {
    if (!lead && !message) return []
    return [{
      _key: 'callout',
      _type: 'block',
      style: 'normal',
      markDefs: [],
      children: [
        ...(lead ? [{_key: 'lead', _type: 'span' as const, text: lead, marks: ['strong']}] : []),
        ...(message ? [{_key: 'message', _type: 'span' as const, text: lead ? ` ${message}` : message, marks: []}] : []),
      ],
    }]
  }

  return {
    iceTheatre: block(copy.teamsInterested, copy.iceTheatreAuditionInfo),
    tremors: block(copy.teamsAgeLevelRequirements, copy.tremorsEligibilityInfo),
  }
}
