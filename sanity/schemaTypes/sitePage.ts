import {defineArrayMember, defineField, defineType} from 'sanity'

import {editorialFields, editorialFieldName} from '@/lib/page-editorial-copy'
import {pageSectionGroups} from '@/lib/page-section-order'
import {defaultAboutLayout} from '@/lib/page-layout'
import {cardGroups, isLegacyCardField} from '@/lib/content-cards'
import {websitePhoto} from './websitePhoto'
import {builtInPages, pageImageRoutes} from '@/lib/website-pages'
import {SectionFields} from '../components/SectionFields'
import {PageEditorInput} from '../components/PageEditorInput'

function copyFieldset(route: string, section: string) {
  return editorialFieldName(route, section || 'general')
}

const sectionTitles: Record<string, string> = {
  '': 'Page wording',
  'page-links': 'Jump links',
  'event-cards': 'Event cards',
  'event-details': 'Event detail page',
  'news-posts': 'News cards and posts',
  'message-form': 'Contact form',
}

const editorialDescriptions: Record<string, string> = {
  announcementsReadMore: 'Link text on Home and Announcements news cards. Each card opens its own news post.',
  eventsDateLabel: 'Label before the date on Home and Events cards.',
  eventsLocationLabel: 'Label before the location on Home and Events cards.',
  eventsCardDetails: 'Prompt shown on Home and Events cards when an event has a description.',
  eventsCardRegister: 'Register button text on Home and Events cards when the event has a ticket link.',
  eventsCardMore: 'Details button text on Home and Events cards.',
  eventsGalaLabel: 'Badge on Home and Events cards and on the event detail page.',
  eventsCompetitionLabel: 'Badge on Home and Events cards and on the event detail page.',
  eventsTestSessionLabel: 'Badge on Home and Events cards and on the event detail page.',
  eventsOtherLabel: 'Badge on Home and Events cards and on the event detail page.',
  membershipCategoriesButtonUrl: 'Address for the Membership categories button. Its label is in Join → Categories button label.',
}

export default defineType({
  name: 'sitePage',
  title: 'Built-in website page',
  type: 'document',
  components: {input: PageEditorInput},
  fieldsets: [
    {name: 'homeSlides', title: 'Homepage carousel'},
    {name: 'homeNews', title: 'Latest News'},
    {name: 'homeEvents', title: 'Upcoming Events'},
    {name: 'homeLinks', title: 'Quick Links'},
    {name: 'join', title: 'Join or Renew'},
    {name: 'categories', title: 'Membership Categories'},
    {name: 'policies', title: 'Volunteer, conduct & safety'},
    {name: 'membershipContact', title: 'Questions about membership?'},
    {name: 'mission', title: 'Mission'},
    {name: 'members', title: 'Our Members'},
    {name: 'programs', title: 'Programs'},
    {name: 'history', title: 'Club History'},
    {name: 'board', title: 'Board & Contacts'},
  ],
  fields: [
    defineField({
      name: 'route', title: 'Website URL', type: 'string', readOnly: true,
      description: 'This address is part of the website layout and stays the same when you edit the heading.',
    }),
    defineField({name: 'title', title: 'Page heading', type: 'string', hidden: ({document}) => document?.route === '/', validation: (Rule) => Rule.custom((value, {document}) => document?.route === '/' || !!value || 'Enter a page heading.')}),
    ...pageSectionGroups.map(({route, field, sections}) => defineField({
      name: field, title: 'Section order', type: 'array',
      of: [defineArrayMember({type: 'string', options: {list: sections.map(([value, title]) => ({value, title}))}})],
      hidden: ({document}) => document?.route !== route || document?.useCustomContent === true,
      description: 'Add and drag the sections into order. Sections you leave out appear afterward in the default order.',
      validation: (Rule) => Rule.unique(),
    })),
    defineField({name: 'seoTitle', title: 'Browser and search title', type: 'string'}),
    defineField({name: 'seoDescription', title: 'Search description', type: 'text', rows: 2}),
    defineField({
      name: 'useCustomContent', title: 'Use the content below as the page body', type: 'boolean',
      description: 'Replaces the built-in sections when Content blocks has content. The site header, page heading, and footer remain visible.',
    }),
    defineField({name: 'description', title: 'Short description', type: 'text', rows: 3, hidden: ({document}) => document?.route === '/', description: 'Shown below the page heading when the design has an intro area.'}),
    defineField({
      name: 'aboutSections',
      title: 'Page sections',
      description:
        'Drag to reorder. Use Add item to place a Text section or Image wherever you want it on the page. An Image added here appears in that spot after you publish.',
      type: 'array',
      hidden: ({document}) => document?.route !== '/about',
      initialValue: defaultAboutLayout,
      of: [
        defineArrayMember({type: 'aboutSection'}),
        defineArrayMember({type: 'pageTextSection'}),
        defineArrayMember({
          ...websitePhoto,
          name: 'image',
          description:
            'This image appears in this position on the About page after you publish. Upload a new file or Select one from the library, and add alt text if it conveys information.',
        }),
      ],
      validation: (rule) => rule.custom((items) => {
        const sections = (items ?? []).flatMap((item) =>
          item && typeof item === 'object' && 'section' in item && typeof item.section === 'string'
            ? [item.section]
            : [],
        )
        return new Set(sections).size === sections.length || 'Use each existing About section once.'
      }),
    }),
    defineField({
      ...websitePhoto, name: 'featuredImage', title: 'Page image',
      hidden: ({document}) => typeof document?.route !== 'string' || !pageImageRoutes.includes(document.route),
      description:
        'Upload a new file or Select an existing one from the library. This photo appears below the opening section on this page. Add alt text when the image conveys information, then publish and check the draft preview.',
    }),
    defineField({
      name: 'programsCallouts', type: 'object', hidden: true,
      fields: ['iceTheatre', 'tremors'].map((name) => defineField({
        name, type: 'array', of: [defineArrayMember({type: 'block'})],
      })),
    }),
    defineField({
      name: 'resourcesCardImages', type: 'object', hidden: true,
      fields: ['financialAssistance', 'volunteer'].map((name) => defineField({name, type: 'image'})),
    }),
    defineField({
      name: 'cardGroups',
      title: 'Cards on this page',
      type: 'object',
      hidden: ({document}) => !Object.values(cardGroups).some(({route}) => route === document?.route),
      fields: Object.entries(cardGroups).map(([name, group]) => defineField({
        name, title: group.title, type: 'object',
        hidden: ({document}) => document?.route !== group.route,
        fields: [
          ...(group.heading ? [defineField({name: 'heading', title: 'Section heading', type: 'string'})] : []),
          defineField({name: 'cards', title: 'Cards', type: 'array', of: [defineArrayMember({type: 'contentCard'})]}),
        ],
      })),
    }),
    defineField({
      name: 'editorialCopy',
      title: 'Page wording',
      type: 'object',
      components: {field: SectionFields},
      hidden: ({document}) => typeof document?.route !== 'string' || !editorialFields[document.route],
      fieldsets: Object.entries(editorialFields).flatMap(([route, fields]) => (
        [...new Set(Object.entries(fields).filter(([key]) => !isLegacyCardField(route, key)).map(([, field]) => field.section))]
          .map((section) => ({
            name: copyFieldset(route, section),
            title: sectionTitles[section] ?? section.replaceAll('-', ' ').replace(/^./, (letter) => letter.toUpperCase()),
          }))
      )),
      fields: Object.entries(editorialFields).flatMap(([route, fields]) => Object.entries(fields)
        .map(([key, field]) => {
          const name = editorialFieldName(route, key)
          return defineField({
            name,
            title: field.title,
            description: editorialDescriptions[name],
            fieldset: isLegacyCardField(route, key) ? undefined : copyFieldset(route, field.section),
            hidden: ({document}) => document?.route !== route || isLegacyCardField(route, key),
            type: field.kind === 'url' ? 'url' : field.kind === 'text' ? 'text' : 'string',
            ...(field.kind === 'url' ? {validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https', 'mailto']})} : {}),
          })
        })),
    }),
    defineField({name: 'homeSlideFallbackLabel', title: 'Default slide button text', type: 'string', fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeSlideFallbackUrl', title: 'Default slide button address', type: 'url', fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/', validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']})}),
    defineField({name: 'homeSlidesLabel', title: 'Carousel accessibility label', type: 'string', fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homePreviousSlideLabel', title: 'Previous slide label', type: 'string', fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeNextSlideLabel', title: 'Next slide label', type: 'string', fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeSlideLabel', title: 'Slide picker label', type: 'string', fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeNewsHeading', title: 'Section heading', type: 'string', fieldset: 'homeNews', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeNewsLinkLabel', title: 'News link text', type: 'string', fieldset: 'homeNews', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeNewsLinkUrl', title: 'News link address', type: 'url', fieldset: 'homeNews', hidden: ({document}) => document?.route !== '/', validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']})}),
    defineField({name: 'homeNewsEmptyText', title: 'Text when there are no posts', type: 'string', fieldset: 'homeNews', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeEventsHeading', title: 'Section heading', type: 'string', fieldset: 'homeEvents', hidden: ({document}) => document?.route !== '/'}),
    defineField({name: 'homeQuickLinksHeading', title: 'Section heading', type: 'string', fieldset: 'homeLinks', hidden: ({document}) => document?.route !== '/'}),
    defineField({
      name: 'homeQuickLinks', title: 'Links', type: 'array', fieldset: 'homeLinks', hidden: ({document}) => document?.route !== '/',
      of: [{type: 'object', fields: [
        defineField({...websitePhoto, name: 'image', title: 'Image or icon', fields: []}),
        defineField({name: 'label', title: 'Link text', type: 'string', validation: (Rule) => Rule.required()}),
        defineField({name: 'description', title: 'Short description', type: 'string'}),
        defineField({name: 'href', title: 'Link address', type: 'url', validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ['http', 'https']})}),
      ], preview: {select: {title: 'label', subtitle: 'href'}}}],
    }),
    defineField({name: 'aboutMissionHeading', title: 'Section heading', type: 'string', fieldset: 'mission', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutMissionIntro', title: 'Mission statement', type: 'text', rows: 2, fieldset: 'mission', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutMissionParagraphs', title: 'Mission paragraphs', type: 'array', of: [{type: 'text'}], fieldset: 'mission', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutMembersHeading', title: 'Section heading', type: 'string', fieldset: 'members', hidden: ({document}) => document?.route !== '/about'}),
    defineField({
      name: 'aboutMemberCards', title: 'Member cards', type: 'array', fieldset: 'members', hidden: ({document}) => document?.route !== '/about',
      of: [{type: 'object', fields: [
        defineField({name: 'title', title: 'Card title', type: 'string', validation: (Rule) => Rule.required()}),
        defineField({name: 'body', title: 'Card text', type: 'text'}),
      ]}],
    }),
    defineField({name: 'aboutProgramsHeading', title: 'Section heading', type: 'string', fieldset: 'programs', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutProgramsIntro', title: 'Introduction', type: 'text', fieldset: 'programs', hidden: ({document}) => document?.route !== '/about'}),
    defineField({
      name: 'aboutProgramLinks', title: 'Program links', type: 'array', fieldset: 'programs', hidden: ({document}) => document?.route !== '/about',
      of: [{type: 'object', fields: [
        defineField({name: 'label', title: 'Link text', type: 'string', validation: (Rule) => Rule.required()}),
        defineField({name: 'description', title: 'Short description', type: 'string'}),
        defineField({name: 'href', title: 'Link address', type: 'url', validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ['http', 'https']})}),
      ], preview: {select: {title: 'label', subtitle: 'href'}}}],
    }),
    defineField({name: 'aboutHistoryHeading', title: 'Section heading', type: 'string', fieldset: 'history', hidden: ({document}) => document?.route !== '/about'}),
    defineField({
      name: 'aboutHistorySections', title: 'History chapters', type: 'array', fieldset: 'history', hidden: ({document}) => document?.route !== '/about',
      of: [{type: 'object', fields: [
        defineField({name: 'title', title: 'Heading', type: 'string', validation: (Rule) => Rule.required()}),
        defineField({name: 'paragraphs', title: 'Paragraphs', type: 'array', of: [{type: 'text'}], validation: (Rule) => Rule.required()}),
        defineField({
          ...websitePhoto,
          title: 'Chapter photo',
          description: 'Optional. This photo appears below the chapter text. Upload a photo or select one from the library. Use Caption for any visible credit.',
        }),
      ], preview: {select: {title: 'title', media: 'photo'}}}],
    }),
    defineField({name: 'aboutHistoryCredit', title: 'History credit', type: 'text', fieldset: 'history', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutBoardHeading', title: 'Section heading', type: 'string', fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutMailingHeading', title: 'Mailing address heading', type: 'string', fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutRinkHeading', title: 'Rink heading', type: 'string', fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutContactLabel', title: 'Contact link text', type: 'string', fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    defineField({name: 'aboutContactUrl', title: 'Contact link address', type: 'url', fieldset: 'board', hidden: ({document}) => document?.route !== '/about', validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']})}),
    defineField({name: 'membershipRenewalTitle', fieldset: 'join', title: 'Renewal section heading', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipJoinButtonLabel', fieldset: 'join', title: 'Join button label', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipEntryEezeUrl', fieldset: 'join', title: 'EntryEeze link', type: 'url', description: 'Address for the Membership Join button. Its label is in Join button label. The footer and competition pages use their own shared EntryEeze URL in Website settings.', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipCategoriesButtonLabel', fieldset: 'join', title: 'Categories button label', type: 'string', description: 'Text for the Membership categories button. Its address is in Page wording → Categories button address.', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipRenewalParagraphs', fieldset: 'join', title: 'Renewal paragraphs', type: 'array', of: [{type: 'text', rows: 3}], hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipRenewalChecklistHeading', fieldset: 'join', title: 'Renewal checklist heading', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipRenewalChecklist', fieldset: 'join', title: 'Renewal checklist', type: 'array', of: [{type: 'string'}], hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipRenewalButtonLabel', fieldset: 'join', title: 'Renew button label', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipNewsletterButtonLabel', fieldset: 'join', title: 'Newsletter link label', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipNewsletterArchiveUrl', fieldset: 'join', title: 'Newsletter link URL', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipCategoriesTitle', fieldset: 'categories', title: 'Membership categories heading', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipCategoriesIntro', fieldset: 'categories', title: 'Membership categories intro', type: 'text', rows: 2, hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipTransferNotice', fieldset: 'categories', title: 'Transfer fee notice', type: 'text', rows: 2, hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipQuestionHeading', fieldset: 'membershipContact', title: 'Questions section heading', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipQuestionText', fieldset: 'membershipContact', title: 'Questions section text', type: 'text', rows: 2, hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipQuestionButtonLabel', fieldset: 'membershipContact', title: 'Contact button label', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'membershipQuestionButtonUrl', fieldset: 'membershipContact', title: 'Contact button URL', type: 'string', hidden: ({document}) => document?.route !== '/membership'}),
    defineField({name: 'announcementsShowNewsletterSignup', title: 'Show newsletter signup', type: 'boolean', hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsNewsletterUrl', title: 'Newsletter signup embed URL', type: 'url', hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsNewsletterFrameTitle', title: 'Newsletter signup accessibility label', type: 'string', hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsNewsletterFrameHeight', title: 'Newsletter signup height', type: 'number', validation: (Rule) => Rule.positive(), hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsShowInstagram', title: 'Show Instagram card', type: 'boolean', hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsInstagramUrl', title: 'Instagram profile URL', type: 'url', hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsInstagramHeading', title: 'Instagram card heading', type: 'string', hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'announcementsInstagramIntro', title: 'Instagram card text', type: 'text', rows: 2, hidden: ({document}) => document?.route !== '/announcements'}),
    defineField({name: 'newsletterSignupUrl', title: 'Zeffy signup form address', type: 'url', hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive'}),
    defineField({name: 'newsletterArchiveUrl', title: 'Newsletter archive address', type: 'url', hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive'}),
    defineField({name: 'newsletterCurrentIssueUrl', title: 'Current issue address', type: 'url', hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive'}),
    defineField({
      name: 'newsletterIssueDisplay', title: 'Current issue display', type: 'string',
      hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive',
      description: 'Use a link for newsletters that download or are hosted on a site that blocks embeds.',
      options: {list: [{title: 'Link to the issue', value: 'link'}, {title: 'Embed and link to the issue', value: 'embed'}], layout: 'radio'},
    }),
    defineField({name: 'newsletterIssueLinkLabel', title: 'Current issue link text', type: 'string', hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive'}),
    defineField({name: 'newsletterCurrentIssueLabel', title: 'Current issue heading', type: 'string', hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive'}),
    defineField({name: 'donateFormUrl', title: 'Donation form embed URL', type: 'url', hidden: ({document}) => document?.route !== '/donate'}),
    defineField({
      name: 'membershipInfoSections', fieldset: 'policies', title: 'Volunteer, conduct & safety sections', type: 'array', hidden: ({document}) => document?.route !== '/membership',
      of: [{type: 'object', fields: [
        defineField({name: 'title', title: 'Heading', type: 'string'}),
        defineField({name: 'text', title: 'Text', type: 'text', rows: 3}),
        defineField({name: 'linkLabel', title: 'Link label', type: 'string'}),
        defineField({name: 'linkUrl', title: 'Link URL', type: 'string'}),
      ]}],
    }),
    defineField({
      name: 'photos', title: 'Page photos', type: 'array', hidden: ({document}) => document?.route !== '/tests-passed',
      description: 'Photos shown above the Tests Passed records.',
      of: [{...websitePhoto, name: 'image'}],
    }),
    defineField({
      name: 'content', title: 'Content blocks', type: 'array',
      description:
        'Use Insert (+) to add an image, PDF, or embed between blocks. An image appears on the page only after it is attached here and the page is published.',
      of: [
        {type: 'block'},
        {...websitePhoto, name: 'image'},
        {type: 'file', options: {accept: 'application/pdf'}, fields: [
          defineField({name: 'caption', title: 'Caption', type: 'string'}),
        ]},
        {type: 'embed'},
      ],
    }),
  ],
  preview: {
    select: {title: 'title', route: 'route'},
    prepare: ({title, route}) => ({
      title: title || builtInPages.find((page) => page.route === route)?.title || 'Built-in website page',
      subtitle: route,
    }),
  },
})
