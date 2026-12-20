import type {FieldDefinition} from '@sanity/types'
import {shortcutNames} from '@/lib/home-page-defaults'
import {richContent, field, required} from './fields'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {editorialFields, editorialFieldName, isLegacyOrganizationName} from '@/lib/page-editorial-copy'
import {pageSectionGroups} from '@/lib/page-section-order'
import {defaultAboutLayout} from '@/lib/page-layout'
import {cardGroups, isLegacyCardField} from '@/lib/content-cards'
import {websitePhoto} from './websitePhoto'
import {builtInPages, pageImageRoutes} from '@/lib/website-pages'
import {SectionFields} from '../components/SectionFields'
import {PageEditorInput} from '../components/PageEditorInput'

function fieldsFor(route: string, fields: FieldDefinition[]) {
  return fields.map((field) => ({...field, hidden: ({document}) => document?.route !== route}))
}

function isLegacyEditorialField(route: string, key: string) {
  return isLegacyCardField(route, key) || isLegacyOrganizationName(route, key)
}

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
  groups: [
    {name: 'content', title: 'Page content', default: true},
    {name: 'layout', title: 'Layout'},
    {name: 'search', title: 'Search and page address'},
  ],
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
    field.string('route', 'Website URL', {
      group: 'search',
      readOnly: true,
      description: 'This address is part of the website layout and stays the same when you edit the heading.',
    }),
    field.string('title', 'Page heading', {
      hidden: ({document}) => document?.route === '/' && document.useCustomContent !== true,
      validation: (rule) => rule.custom((value, {document}) =>
        (document?.route === '/' && document.useCustomContent !== true) || !!value?.trim() || 'Enter a page heading.',
      ),
    }),
    ...pageSectionGroups.map(({route, field, sections}) => defineField({
      name: field, group: 'layout', title: 'Section order', type: 'array',
      of: [defineArrayMember({type: 'string', options: {list: sections.map(([value, title]) => ({value, title}))}})],
      hidden: ({document}) => document?.route !== route || document?.useCustomContent === true,
      description: 'Drag the sections into the order you want visitors to see.',
      validation: (Rule) => Rule.custom((value, {document}) => {
        if (document?.route !== route || document.useCustomContent === true) return true
        return (Array.isArray(value) && value.length === sections.length
          && sections.every(([key]) => value.includes(key))) || 'Include each page section once.'
      }),
    })),
    defineField({name: 'seoTitle', group: 'search', title: 'Browser and search title', type: 'string'}),
    defineField({name: 'seoDescription', group: 'search', title: 'Search description', type: 'text', rows: 2}),
    defineField({
      name: 'useCustomContent', group: 'layout', title: 'Use the content below as the page body', type: 'boolean',
      description: 'Replaces the built-in sections. The site header, page heading, and footer stay visible.',
      validation: (rule) => rule.custom((enabled, {document}) =>
        !enabled || (Array.isArray(document?.content) && document.content.length > 0)
          || 'Add a block under Page content before replacing the built-in sections.',
      ),
    }),
    defineField({name: 'description', title: 'Short description', type: 'text', rows: 3, hidden: ({document}) => document?.route === '/' && document.useCustomContent !== true, description: 'Shown below the page heading when the design has an intro area.'}),
    defineField({
      name: 'aboutSections', group: 'layout',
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
          ...(group.heading ? [field.string('heading', 'Section heading')] : []),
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
        [...new Set(Object.entries(fields).filter(([key]) => !isLegacyEditorialField(route, key)).map(([, field]) => field.section))]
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
            fieldset: isLegacyEditorialField(route, key) ? undefined : copyFieldset(route, field.section),
            hidden: ({document}) => document?.route !== route || isLegacyEditorialField(route, key),
            type: field.kind === 'url' ? 'url' : field.kind === 'text' ? 'text' : 'string',
            ...(field.kind === 'url' ? {validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https', 'mailto']})} : {}),
          })
        })),
    }),
    defineField({
      name: 'homeShortcuts', title: 'Shortcuts below the slideshow', type: 'object',
      description: 'Open a shortcut to edit its text or destination, or turn on Hide this shortcut.',
      hidden: ({document}) => document?.route !== '/' || Boolean(document?.useCustomContent && document?.content),
      fields: shortcutNames.map((name) => defineField({
        name, title: name.charAt(0).toUpperCase() + name.slice(1), type: 'object',
        options: {collapsible: true, collapsed: true},
        fields: [
          field.string('label', 'Link text', {validation: (rule) => rule.custom((value, {parent}) =>
            (typeof parent === 'object' && parent !== null && 'hidden' in parent && parent.hidden === true) || Boolean(value?.trim()) || 'Enter link text.',
          )}),
          field.url('href', 'Link address', {validation: (rule) => rule
            .uri({allowRelative: true, scheme: ['http', 'https']})
            .custom((value, {parent}) =>
              (typeof parent === 'object' && parent !== null && 'hidden' in parent && parent.hidden === true) || Boolean(value?.trim()) || 'Enter a link address.',
            ),
          }),
          field.boolean('hidden', 'Hide this shortcut'),
        ],
      })),
    }),
    field.string('homeSlideFallbackLabel', 'Shared button text', {
      fieldset: 'homeSlides',
      description: 'Label for the button that appears on every slide beside any slide-specific button.',
      hidden: ({document}) => document?.route !== '/',
    }),
    field.url('homeSlideFallbackUrl', 'Shared button address', {
      fieldset: 'homeSlides',
      description: 'Address for the button that appears on every slide beside any slide-specific button.',
      hidden: ({document}) => document?.route !== '/',
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),
    field.string('homeSlidesLabel', 'Carousel accessibility label', {
      fieldset: 'homeSlides',
      hidden: ({document}) => document?.route !== '/',
    }),
    field.string('homePreviousSlideLabel', 'Previous slide label', {
      fieldset: 'homeSlides',
      hidden: ({document}) => document?.route !== '/',
    }),
    field.string('homeNextSlideLabel', 'Next slide label', {fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    field.string('homeSlideLabel', 'Slide picker label', {fieldset: 'homeSlides', hidden: ({document}) => document?.route !== '/'}),
    field.string('homeNewsHeading', 'Section heading', {fieldset: 'homeNews', hidden: ({document}) => document?.route !== '/'}),
    field.string('homeNewsLinkLabel', 'News link text', {fieldset: 'homeNews', hidden: ({document}) => document?.route !== '/'}),
    field.url('homeNewsLinkUrl', 'News link address', {
      fieldset: 'homeNews',
      hidden: ({document}) => document?.route !== '/',
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),
    field.string('homeNewsEmptyText', 'Text when there are no posts', {
      fieldset: 'homeNews',
      hidden: ({document}) => document?.route !== '/',
    }),
    field.string('homeEventsHeading', 'Section heading', {fieldset: 'homeEvents', hidden: ({document}) => document?.route !== '/'}),
    field.string('homeQuickLinksHeading', 'Section heading', {fieldset: 'homeLinks', hidden: ({document}) => document?.route !== '/'}),
    defineField({
      name: 'homeQuickLinks', title: 'Links', type: 'array', fieldset: 'homeLinks', hidden: ({document}) => document?.route !== '/',
      of: [{type: 'object', fields: [
        defineField({...websitePhoto, name: 'image', title: 'Image or icon', fields: []}),
        field.url('imageUrl', 'Image or icon address', {
          description: 'Used when no image is attached above.',
          validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']}),
        }),
        field.string('label', 'Link text', {validation: required}),
        field.string('description', 'Short description'),
        field.url('href', 'Link address', {validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ['http', 'https']})}),
      ], preview: {select: {title: 'label', subtitle: 'href'}}}],
    }),
    field.string('aboutMissionHeading', 'Section heading', {fieldset: 'mission', hidden: ({document}) => document?.route !== '/about'}),
    field.text('aboutMissionIntro', 'Mission statement', {
      rows: 2,
      fieldset: 'mission',
      hidden: ({document}) => document?.route !== '/about',
    }),
    defineField({name: 'aboutMissionParagraphs', title: 'Mission paragraphs', type: 'array', of: [{type: 'text'}], fieldset: 'mission', hidden: ({document}) => document?.route !== '/about'}),
    field.string('aboutMembersHeading', 'Section heading', {fieldset: 'members', hidden: ({document}) => document?.route !== '/about'}),
    defineField({
      name: 'aboutMemberCards', title: 'Member cards', type: 'array', fieldset: 'members', hidden: ({document}) => document?.route !== '/about',
      of: [{type: 'object', fields: [
        field.string('title', 'Card title', {validation: required}),
        field.text('body', 'Card text'),
      ]}],
    }),
    field.string('aboutProgramsHeading', 'Section heading', {
      fieldset: 'programs',
      hidden: ({document}) => document?.route !== '/about',
    }),
    field.text('aboutProgramsIntro', 'Introduction', {fieldset: 'programs', hidden: ({document}) => document?.route !== '/about'}),
    defineField({
      name: 'aboutProgramLinks', title: 'Program links', type: 'array', fieldset: 'programs', hidden: ({document}) => document?.route !== '/about',
      of: [{type: 'object', fields: [
        field.string('label', 'Link text', {validation: required}),
        field.string('description', 'Short description'),
        field.url('href', 'Link address', {validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ['http', 'https']})}),
      ], preview: {select: {title: 'label', subtitle: 'href'}}}],
    }),
    field.string('aboutHistoryHeading', 'Section heading', {fieldset: 'history', hidden: ({document}) => document?.route !== '/about'}),
    defineField({
      name: 'aboutHistorySections', title: 'History chapters', type: 'array', fieldset: 'history', hidden: ({document}) => document?.route !== '/about',
      of: [{type: 'object', fields: [
        field.string('title', 'Heading', {validation: required}),
        defineField({name: 'paragraphs', title: 'Paragraphs', type: 'array', of: [{type: 'text'}], validation: (Rule) => Rule.required()}),
        defineField({
          ...websitePhoto,
          title: 'Chapter photo',
          description: 'Optional. This photo appears below the chapter text. Upload a photo or select one from the library. Use Caption for any visible credit.',
        }),
      ], preview: {select: {title: 'title', media: 'photo'}}}],
    }),
    field.text('aboutHistoryCredit', 'History credit', {fieldset: 'history', hidden: ({document}) => document?.route !== '/about'}),
    field.string('aboutBoardHeading', 'Section heading', {fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    field.string('aboutMailingHeading', 'Mailing address heading', {
      fieldset: 'board',
      hidden: ({document}) => document?.route !== '/about',
    }),
    field.string('aboutRinkHeading', 'Rink heading', {fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    field.string('aboutContactLabel', 'Contact link text', {fieldset: 'board', hidden: ({document}) => document?.route !== '/about'}),
    field.url('aboutContactUrl', 'Contact link address', {
      fieldset: 'board',
      hidden: ({document}) => document?.route !== '/about',
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),
    field.string('membershipRenewalTitle', 'Renewal section heading', {
      fieldset: 'join',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipJoinButtonLabel', 'Join button label', {
      fieldset: 'join',
      description: 'Edit the destination under Website settings → Header, footer and links → Registration links.',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.url('membershipEntryEezeUrl', 'Former page-specific EntryEeze address', {hidden: true}),
    field.string('membershipCategoriesButtonLabel', 'Categories button label', {
      fieldset: 'join',
      description: 'Text for the Membership categories button. Its address is in Page wording → Categories button address.',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    defineField({name: 'membershipRenewalParagraphs', fieldset: 'join', title: 'Renewal paragraphs', type: 'array', of: [{type: 'text', rows: 3}], hidden: ({document}) => document?.route !== '/membership'}),
    field.string('membershipRenewalChecklistHeading', 'Renewal checklist heading', {
      fieldset: 'join',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    defineField({name: 'membershipRenewalChecklist', fieldset: 'join', title: 'Renewal checklist', type: 'array', of: [{type: 'string'}], hidden: ({document}) => document?.route !== '/membership'}),
    field.string('membershipRenewalButtonLabel', 'Renew button label', {
      fieldset: 'join',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipNewsletterButtonLabel', 'Newsletter link label', {
      fieldset: 'join',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipNewsletterArchiveUrl', 'Newsletter link URL', {
      fieldset: 'join',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipCategoriesTitle', 'Membership categories heading', {
      fieldset: 'categories',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.text('membershipCategoriesIntro', 'Membership categories intro', {
      fieldset: 'categories',
      rows: 2,
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.text('membershipTransferNotice', 'Transfer fee notice', {
      fieldset: 'categories',
      rows: 2,
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipQuestionHeading', 'Questions section heading', {
      fieldset: 'membershipContact',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.text('membershipQuestionText', 'Questions section text', {
      fieldset: 'membershipContact',
      rows: 2,
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipQuestionButtonLabel', 'Contact button label', {
      fieldset: 'membershipContact',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.string('membershipQuestionButtonUrl', 'Contact button URL', {
      fieldset: 'membershipContact',
      hidden: ({document}) => document?.route !== '/membership',
    }),
    field.boolean('announcementsShowNewsletterSignup', 'Show newsletter signup', {
      hidden: ({document}) => document?.route !== '/announcements',
    }),
    field.url('announcementsNewsletterUrl', 'Former page-specific newsletter signup address', {hidden: true}),
    field.string('announcementsNewsletterFrameTitle', 'Newsletter signup accessibility label', {
      hidden: ({document}) => document?.route !== '/announcements',
    }),
    field.number('announcementsNewsletterFrameHeight', 'Newsletter signup height', {
      validation: (Rule) => Rule.positive(),
      hidden: ({document}) => document?.route !== '/announcements',
    }),
    field.boolean('announcementsShowInstagram', 'Show Instagram card', {description: 'Edit the profile address in Website settings → Club details → Social links.', hidden: ({document}) => document?.route !== '/announcements'}),
    field.url('announcementsInstagramUrl', 'Former page-specific Instagram address', {hidden: true}),
    field.string('announcementsInstagramHeading', 'Instagram card heading', {
      hidden: ({document}) => document?.route !== '/announcements',
    }),
    field.text('announcementsInstagramIntro', 'Instagram card text', {
      rows: 2,
      hidden: ({document}) => document?.route !== '/announcements',
    }),
    field.url('newsletterSignupUrl', 'Former page-specific signup address', {hidden: true}),
    field.url('newsletterArchiveUrl', 'Newsletter archive address', {
      hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive',
    }),
    field.url('newsletterCurrentIssueUrl', 'Current issue address', {
      hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive',
    }),
    field.string('newsletterIssueDisplay', 'Current issue display', {
      hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive',
      description: 'Use a link for newsletters that download or are hosted on a site that blocks embeds.',
      options: {list: [{title: 'Link to the issue', value: 'link'}, {title: 'Embed and link to the issue', value: 'embed'}], layout: 'radio'},
    }),
    field.string('newsletterIssueLinkLabel', 'Current issue link text', {
      hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive',
    }),
    field.string('newsletterCurrentIssueLabel', 'Current issue heading', {
      hidden: ({document}) => document?.route !== '/the-inside-edge-newsletter-archive',
    }),
    field.url('donateFormUrl', 'Donation form embed URL', {hidden: ({document}) => document?.route !== '/donate'}),
    defineField({
      name: 'membershipInfoSections', fieldset: 'policies', title: 'Volunteer, conduct & safety sections', type: 'array', hidden: ({document}) => document?.route !== '/membership',
      of: [{type: 'object', fields: [
        field.string('title', 'Heading'),
        field.text('text', 'Text', {rows: 3}),
        field.string('linkLabel', 'Link label'),
        field.string('linkUrl', 'Link URL'),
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
      of: richContent,
    }),
  ].map((field) => ({group: 'content', ...field})),
  preview: {
    select: {title: 'title', route: 'route'},
    prepare: ({title, route}) => ({
      title: title || builtInPages.find((page) => page.route === route)?.title || 'Built-in website page',
      subtitle: route,
    }),
  },
})
