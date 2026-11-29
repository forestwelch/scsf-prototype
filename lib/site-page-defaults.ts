import {aboutPageDefaults} from './about-page-defaults'
import {homePageDefaults} from './home-page-defaults'
import {eventsPageDefaults, membershipPageDefaults} from './membership-page-defaults'
import {siteSettingsDefaults} from './site-settings-defaults'
import {defaultAboutLayout} from './page-layout'
import {legacyCardGroups} from './content-cards'
import {getEditorialCopyDefaults, getPageEditorialCopy} from './page-editorial-copy'
import type {SiteSettings} from './sanity.queries'

const headings: Record<string, {title: string; description: string}> = {
  '/about': {title: 'About SCSF', description: 'The Skating Club of San Francisco, Inc. — dedicated to the promotion of the sport of figure skating since 1932.'},
  '/programs': {title: 'Programs', description: 'From performance teams to competitive testing, SCSF offers programs for skaters at every level.'},
  '/resources': {title: 'Club Resources', description: 'Everything you need as an SCSF member — coaches, testing, ice time, competition info, and more.'},
  '/tests-passed': {title: 'Tests Passed', description: 'Congratulations to all SCSF members who have passed their US Figure Skating tests.'},
  '/announcements': {title: 'Announcements', description: 'Stay up to date with the latest news from the Skating Club of San Francisco.'},
  '/faqs': {title: 'Frequently Asked Questions', description: 'Quick answers to common questions about SCSF membership, testing, competitions, and more.'},
  '/donate': {title: 'Support Our Skaters', description: 'Your donation goes directly to supporting SCSF athletes through programs, competitions, and club initiatives.'},
  '/contact': {title: 'Contact Us', description: 'Have a question? Reach out to the SCSF board or find us at Yerba Buena.'},
  '/scsf-coaches': {title: 'SCSF Coaches', description: 'Current coach members of the Skating Club of San Francisco.'},
  '/the-inside-edge-newsletter-archive': {title: 'The Inside Edge', description: 'The quarterly newsletter of the Skating Club of San Francisco.'},
}

function embedUrl(settings: SiteSettings, key: string) {
  return settings.embeds?.find((embed) => embed.key === key)?.url
}

export function getSitePageDefaults(route: string, title: string, settings: SiteSettings = {}) {
  const editorialCopy = getEditorialCopyDefaults(route)
  const defaults: Record<string, unknown> = {
    route,
    title,
    ...headings[route],
    ...(Object.keys(editorialCopy).length ? {editorialCopy} : {}),
  }
  const newsletterUrl = embedUrl(settings, 'newsletter-signup') || settings.zeffyNewsletterUrl

  switch (route) {
    case '/':
      return {...defaults, ...homePageDefaults}
    case '/about':
      return {
        ...defaults, ...aboutPageDefaults, aboutSections: defaultAboutLayout,
        aboutProgramsIntro: `The Club offers multiple programs for skaters of all ages — from pre-school children through adults — to develop their skating and leadership skills. Our home facility is the ${settings.venueName ?? siteSettingsDefaults.venueName} in downtown San Francisco.`,
      }
    case '/programs':
    case '/resources':
      return {...defaults, cardGroups: legacyCardGroups(route, getPageEditorialCopy(route, editorialCopy))}
    case '/membership': {
      const membership = {...membershipPageDefaults}
      const keys = [
        'membershipRenewalTitle', 'membershipRenewalParagraphs', 'membershipRenewalChecklist',
        'membershipCategoriesTitle', 'membershipCategoriesIntro', 'membershipTransferNotice',
        'membershipQuestionHeading', 'membershipQuestionText', 'membershipInfoSections',
      ] as const
      const legacy = Object.fromEntries(keys.flatMap((key) => {
        const value = settings[key]
        return value && (!Array.isArray(value) || value.length) ? [[key, value]] : []
      }))
      return {
        ...defaults, ...membership, ...legacy,
        title: settings.membershipPageTitle || membership.title,
        description: settings.membershipPageIntro || membership.description,
        membershipEntryEezeUrl: settings.entryEezeUrl || membership.membershipEntryEezeUrl,
      }
    }
    case '/events':
      return {...defaults,
        title: settings.eventsPageTitle || eventsPageDefaults.title,
        description: settings.eventsPageIntro || eventsPageDefaults.description,
      }
    case '/announcements':
      return {...defaults,
        title: settings.announcementsPageTitle || defaults.title,
        description: settings.announcementsPageIntro || defaults.description,
        announcementsNewsletterFrameTitle: settings.embeds?.find((embed) => embed.key === 'newsletter-signup')?.label
          || (settings.zeffyNewsletterUrl ? 'Zeffy Newsletter Signup' : 'Newsletter signup'),
        announcementsNewsletterFrameHeight: settings.embeds?.find((embed) => embed.key === 'newsletter-signup')?.height || 280,
        announcementsInstagramHeading: 'Follow us on Instagram',
        announcementsInstagramIntro: 'See club photos, updates, and community news on Instagram.',
        announcementsShowNewsletterSignup: settings.announcementsShowNewsletterSignup === true,
        announcementsShowInstagram: settings.announcementsShowInstagram === true,
        ...(newsletterUrl ? {announcementsNewsletterUrl: newsletterUrl} : {}),
        ...(settings.instagramUrl ? {announcementsInstagramUrl: settings.instagramUrl} : {}),
      }
    case '/tests-passed':
      return settings.testsPassedPhotos?.length ? {...defaults, photos: settings.testsPassedPhotos} : defaults
    case '/donate':
      return {...defaults, donateFormUrl: embedUrl(settings, 'donate-form') || settings.zeffyDonateUrl
        || 'https://www.zeffy.com/embed/donation-form/donate-to-support-our-club-athletes'}
    case '/the-inside-edge-newsletter-archive':
      return {...defaults,
        newsletterSignupUrl: newsletterUrl || 'https://www.zeffy.com/en-US/embed/newsletter-form/sign-up-for-updates-from-the-inside-edge',
        newsletterArchiveUrl: settings.mailchimpArchiveUrl || 'https://us5.campaign-archive.com/home/?u=fc9518edb46da79820c912377&id=7aded53f93',
        newsletterCurrentIssueUrl: settings.currentNewsletterUrl || 'https://gvxwlqyeqlq01lkb.public.blob.vercel-storage.com/uploads/inside-edge-spring-2026.html',
        newsletterCurrentIssueLabel: settings.currentNewsletterLabel || 'Current Issue — Spring 2026',
      }
    default:
      return defaults
  }
}
