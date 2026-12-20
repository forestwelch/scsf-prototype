import {writeFileSync} from 'node:fs'
import {aboutPageDefaults} from '../../lib/about-page-defaults'
import {builtInPages} from '../../lib/website-pages'
import {homePageDefaults} from '../../lib/home-page-defaults'
import {getSitePageDefaults} from '../../lib/site-page-defaults'
import {siteSettingsDefaults} from '../../lib/site-settings-defaults'

const block = (text: string) => ({
  _type: 'block', _key: 'paragraph', style: 'normal', markDefs: [],
  children: [{_type: 'span', _key: 'text', marks: [], text}],
})

function link(key: string, label: string, customPath: string, options = {}) {
  return {_key: key, label, customPath, linkType: 'custom', ...options}
}

const settings = {_id: 'siteSettings', _type: 'siteSettings', ...siteSettingsDefaults}
const documents = [
  settings,
  ...builtInPages.flatMap(({id, route, title}) => {
    const page = {_id: id, _type: 'sitePage', ...getSitePageDefaults(route, title, settings)}
    if (route === '/') return [page, {
      ...page, _id: 'drafts.site-page-home',
      homeShortcuts: {
        ...homePageDefaults.homeShortcuts,
        membership: {label: 'Join or Renew', hidden: false},
        events: {...homePageDefaults.homeShortcuts.events, label: 'Calendar', href: '/events#past'},
        history: {...homePageDefaults.homeShortcuts.history, hidden: true},
      },
    }]
    if (route === '/announcements') return [{...page, announcementsShowNewsletterSignup: false}]
    if (route === '/resources') return [page, {
      ...page, _id: `drafts.${id}`, resourcesSectionOrder: ['coaches', 'testing', 'support', 'competition', 'ice-time', 'jackets'],
    }]
    if (route === '/faqs') return [page, {
      ...page, _id: `drafts.${id}`, useCustomContent: true, content: [block('New FAQs in draft.')],
    }]
    if (route !== '/about') return [page]

    return [page, {
      ...page,
      _id: `drafts.${id}`,
      aboutHistorySections: aboutPageDefaults.aboutHistorySections.map((chapter) =>
        chapter._key === '2' ? {
          ...chapter,
          photo: {
            _type: 'image',
            alt: 'Skaters at Sutro Baths',
            caption: 'Photo courtesy of the club archive.',
            asset: {_type: 'reference', _ref: 'image-chapterphoto-640x480-png'},
          },
        } : chapter,
      ),
    }]
  }),
  {
    _id: 'navigation', _type: 'navigation', items: [
      link('news', 'News', '/announcements'),
      link('programs', 'Programs', '/programs', {children: [
        link('teams', 'Teams', '/programs#teams'),
        link('tests', 'Tests Passed', '/tests-passed'),
      ]}),
      link('membership', 'Membership', '/membership'),
      link('about', 'About', '/about', {children: [
        link('mission', 'Our Mission', '/about#mission'),
        link('resources', 'Club Resources', '/resources'),
      ]}),
      link('donate', 'Donate', '/donate', {highlightButton: true}),
    ],
  },
  {
    _id: 'slide', _type: 'heroSlide', active: true, order: 1,
    headline: 'Skate with us', subtitle: 'A San Francisco skating community',
    imageUrl: '/images/logo.png', imageAlt: 'Skating club logo', ctaLabel: 'Explore programs', ctaHref: '/programs',
  },
  {
    _id: 'slide-2', _type: 'heroSlide', active: process.env.SCSF_SMOKE_ONLY !== '1', order: 2,
    headline: 'Join our community', category: 'Membership', subtitle: 'Skaters of all levels welcome at our San Francisco rink throughout the season.',
    imageUrl: '/images/logo.png', imageAlt: 'Skating club logo', ctaLabel: 'View membership', ctaHref: '/membership',
  },
  // Draft replacement for the first slide in Visual Editing.
  {
    _id: 'drafts.slide', _type: 'heroSlide', active: true, order: 1,
    headline: 'Skate with us (draft)', subtitle: 'A San Francisco skating community',
    imageUrl: '/images/logo.png', imageAlt: 'Skating club logo', ctaLabel: 'Explore programs', ctaHref: '/programs',
  },
  {
    _id: 'news', _type: 'announcement', title: 'Club news', slug: {current: 'club-news'}, archived: false,
    publishedAt: '2025-01-14T20:00:00Z', excerpt: 'Updates from the club.', content: [block('Our skaters are preparing for the next show.')],
  },
  {
    _id: 'event', _type: 'event', title: 'Club skating showcase', slug: {current: 'club-showcase'},
    eventType: 'gala', startDate: '2099-03-15T20:00:00Z', isFeatured: true, location: 'Yerba Buena Ice Skating Center',
    description: [block('Join us for a performance from our club skaters.')],
  },
  {
    _id: 'event-test-session', _type: 'event', title: 'Spring test session', slug: {current: 'spring-test-session'},
    eventType: 'testSession', startDate: '2099-04-10T17:00:00Z', location: 'Yerba Buena Ice Skating Center',
    description: [block('Register for the spring US Figure Skating test session.')],
  },
  {
    _id: 'event-past-competition', _type: 'event', title: 'Skate San Francisco 2025', slug: {current: 'skate-san-francisco-2025'},
    eventType: 'competition', startDate: '2025-08-22T21:42:00Z',
    location: 'Yerba Buena Ice Skating Center, 750 Folsom St., San Francisco, CA',
    description: [block('Results from our annual competition are available.')],
  },
  {
    _id: 'event-past-test-session', _type: 'event', title: 'Fall test session', slug: {current: 'fall-test-session'},
    eventType: 'testSession', startDate: '2025-11-08T18:00:00Z', location: 'Yerba Buena Ice Skating Center',
    description: [block('The fall test session welcomed skaters from across the Bay Area.')],
  },
  {_id: 'membership', _type: 'membershipCategory', name: 'Full membership', price: '$135', features: ['Club events', 'Testing']},
  {_id: 'faq', _type: 'faq', question: 'How do I join?', answer: 'Visit the membership page to get started.', category: 'Membership', order: 1},
  {_id: 'board', _type: 'boardMember', name: 'Board Member', role: 'President', order: 1},
  {_id: 'hidden-coach', _type: 'coach', name: 'Archived Coach', listed: false},
  {_id: 'archived-news', _type: 'announcement', slug: {current: 'archived-news'}, archived: true},
  {_id: 'drafts.draft-news', _type: 'announcement', slug: {current: 'draft-news'}},
  {_id: 'coach', _type: 'coach', name: 'Club Coach', specialties: ['Skating skills']},
  {_id: 'test', _type: 'testPassed', skaterName: 'Club Skater', testType: 'moves', testLevel: 'Pre-Preliminary', passedDate: '2025-01'},
  {_id: 'test-singles', _type: 'testPassed', skaterName: 'Singles Skater', testType: 'freeskate', testLevel: 'Preliminary', passedDate: '2025-02'},
  {_id: 'test-dance', _type: 'testPassed', skaterName: 'Dance Skater', testType: 'dance', testLevel: 'Preliminary', passedDate: '2025-03'},
  {_id: 'test-previous', _type: 'testPassed', skaterName: 'Previous Skater', testType: 'moves', testLevel: 'Preliminary', passedDate: '2024-01'},
  {_id: 'custom', _type: 'page', title: 'Club Bylaws', slug: {current: 'club-bylaws'}, content: [block('The club bylaws are available here.')]},
]

writeFileSync(process.argv[2], JSON.stringify(documents))
