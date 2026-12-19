import {cache} from 'react';
import type {ContentCardGroups} from './content-cards';
import type {AboutPageSection, getTeamCallouts} from './page-layout';
import type {supportImages} from './site-images';
import type {siteSettingsDefaults} from './site-settings-defaults';
import type {aboutPageDefaults} from './about-page-defaults';
import type {homePageDefaults} from './home-page-defaults';
import {navigationQuery, type NavItem} from './website-navigation';
import {websiteFetch} from '@/sanity/lib/website-fetch';

// ─── Site Settings (singleton) ───────────────────────────────────────────────

export interface SiteEmbed {
  label: string;
  url: string;
  height?: number;
  key?: string;
}

export interface SiteSettings extends Partial<typeof siteSettingsDefaults> {
  _id?: string;
  headerLogo?: SanityImage;
  orgName?: string;
  poBox?: string;
  mailingCityStateZip?: string;
  venueName?: string;
  venueStreet?: string;
  venueCityStateZip?: string;
  venuePhone?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  webmasterEmail?: string;
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  membershipPageIntro?: string;
  membershipPageTitle?: string;
  membershipRenewalTitle?: string;
  membershipRenewalParagraphs?: string[];
  membershipRenewalChecklist?: string[];
  membershipCategoriesTitle?: string;
  membershipCategoriesIntro?: string;
  membershipTransferNotice?: string;
  membershipQuestionHeading?: string;
  membershipQuestionText?: string;
  membershipInfoSections?: Array<{_key: string; title: string; text?: string; linkLabel?: string; linkUrl?: string}>;
  eventsPageTitle?: string;
  eventsPageIntro?: string;
  announcementsPageTitle?: string;
  announcementsPageIntro?: string;
  testsPassedPhotos?: Array<{
    _key: string;
    alt?: string;
    caption?: string;
    asset?: {url?: string};
  }>;
  zeffyDonateUrl?: string;
  zeffyNewsletterUrl?: string;
  embeds?: SiteEmbed[];
  mailchimpArchiveUrl?: string;
  currentNewsletterUrl?: string;
  currentNewsletterLabel?: string;
  entryEezeUrl?: string;
  emsUrl?: string;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const result = await websiteFetch<SiteSettings | null>(`*[_type == "siteSettings"][0]`);
  return result ?? {};
}

/** Find a named embed from Site Settings by its "key" (e.g. "donate-form"). */
export function findEmbed(settings: SiteSettings, key: string): SiteEmbed | undefined {
  const configuredEmbed = settings.embeds?.find((e) => e.key === key);
  if (configuredEmbed) return configuredEmbed;

  // Preserve the existing Site Settings singleton fields while older data is
  // still stored outside the generic embeds array.
  const legacyEmbeds: Record<string, SiteEmbed | undefined> = {
    'donate-form': settings.zeffyDonateUrl
      ? {key: 'donate-form', label: 'Zeffy Donate Form', url: settings.zeffyDonateUrl}
      : undefined,
    'newsletter-signup': settings.zeffyNewsletterUrl
      ? {key: 'newsletter-signup', label: 'Zeffy Newsletter Signup', url: settings.zeffyNewsletterUrl}
      : undefined,
  };
  return legacyEmbeds[key];
}

// ─── Hero Slides ─────────────────────────────────────────────────────────────

export interface HeroSlide {
  _id: string;
  headline: string;
  subtitle?: string;
  category?: string;
  imageUrl?: string;
  backgroundImage?: SanityImage;
  imageAlt?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  return websiteFetch<HeroSlide[]>(
    `*[_type == "heroSlide" && active == true] | order(order asc) {
      _id, headline, subtitle, category, imageUrl, backgroundImage, imageAlt, ctaLabel, ctaHref
    }`
  );
}

// ─── FAQs ─────────────────────────────────────────────────────────────────────

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

export async function getAllFaqs(): Promise<Faq[]> {
  return websiteFetch<Faq[]>(
    `*[_type == "faq"] | order(category asc, order asc) {
      _id, question, answer, category, order
    }`
  );
}

// ─── Membership Categories ───────────────────────────────────────────────────

export interface MembershipCategory {
  _id: string;
  name: string;
  price: string;
  ageGroup?: string;
  highlight?: boolean;
  features?: string[];
}

export async function getAllMembershipCategories(): Promise<MembershipCategory[]> {
  return websiteFetch<MembershipCategory[]>(
    `*[_type == "membershipCategory"] | order(order asc) {
      _id, name, price, ageGroup, highlight, features
    }`
  );
}

// ─── TypeScript interfaces for Sanity content types ──────────────────────────
export interface SanityImage {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
  hotspot?: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
}

export interface Announcement {
  _id: string;
  title: string;
  slug: {
    current: string;
  };
  publishedAt: string;
  excerpt?: string;
  mainImage?: SanityImage;
  author?: string;
  content?: any[]; // Portable text content
}

export interface Event {
  _id: string;
  title: string;
  slug: {
    current: string;
  };
  eventType: 'gala' | 'competition' | 'testSession' | 'other';
  startDate: string;
  endDate?: string;
  location?: string;
  description?: any[]; // Portable text content
  ticketLink?: string;
  isFeatured?: boolean;
  mainImage?: SanityImage;
}

export interface Coach {
  _id: string;
  name: string;
  photo?: SanityImage;
  bio?: any[];
  rink?: string;
  psaRatings?: string;
  specialties?: string[];
  email?: string;
  phone?: string;
}

export interface BoardMember {
  _id: string;
  name: string;
  role: string;
  photo?: SanityImage;
  bio?: any[];
  order?: number;
}

export interface Page {
  _id: string;
  title: string;
  slug: {
    current: string;
  };
  content?: any[];
}

export interface SitePage extends Partial<Omit<typeof homePageDefaults, 'homeQuickLinks'>>, Partial<Omit<typeof aboutPageDefaults, 'aboutHistorySections'>> {
  seoTitle?: string;
  seoDescription?: string;
  useCustomContent?: boolean;
  homeSectionOrder?: string[];
  membershipSectionOrder?: string[];
  programsSectionOrder?: string[];
  resourcesSectionOrder?: string[];
  newsletterIssueLinkLabel?: string;
  newsletterIssueDisplay?: 'link' | 'embed';

  aboutProgramsIntro?: string;
  aboutSections?: AboutPageSection[];
  aboutHistorySections?: Array<(typeof aboutPageDefaults.aboutHistorySections)[number] & {photo?: SanityImage & {caption?: string}}>;
  cardGroups?: ContentCardGroups;
  featuredImage?: SanityImage & {caption?: string};
  homeQuickLinks?: Array<(typeof homePageDefaults.homeQuickLinks)[number] & {image?: SanityImage}>;
  programsCallouts?: Partial<ReturnType<typeof getTeamCallouts>>;
  resourcesCardImages?: Partial<Record<keyof typeof supportImages, SanityImage>>;

  editorialCopy?: Record<string, string>;
  newsletterSignupUrl?: string;
  newsletterArchiveUrl?: string;
  newsletterCurrentIssueUrl?: string;
  newsletterCurrentIssueLabel?: string;
  _id: string;
  route: string;
  title?: string;
  description?: string;
  content?: any[];
  photos?: Array<{_key: string; alt?: string; caption?: string; asset?: {url?: string}}>;
  membershipRenewalTitle?: string;
  membershipJoinButtonLabel?: string;
  membershipEntryEezeUrl?: string;
  membershipCategoriesButtonLabel?: string;
  membershipRenewalParagraphs?: string[];
  membershipRenewalChecklistHeading?: string;
  membershipRenewalChecklist?: string[];
  membershipRenewalButtonLabel?: string;
  membershipNewsletterButtonLabel?: string;
  membershipNewsletterArchiveUrl?: string;
  membershipCategoriesTitle?: string;
  membershipCategoriesIntro?: string;
  membershipTransferNotice?: string;
  membershipQuestionHeading?: string;
  membershipQuestionText?: string;
  membershipQuestionButtonLabel?: string;
  membershipQuestionButtonUrl?: string;
  membershipInfoSections?: Array<{_key: string; title: string; text?: string; linkLabel?: string; linkUrl?: string}>;
  announcementsShowNewsletterSignup?: boolean;
  announcementsShowInstagram?: boolean;
  announcementsNewsletterUrl?: string;
  announcementsNewsletterFrameTitle?: string;
  announcementsNewsletterFrameHeight?: number;
  announcementsInstagramUrl?: string;
  announcementsInstagramHeading?: string;
  announcementsInstagramIntro?: string;
  donateFormUrl?: string;
}

/** Editable copy associated with a built-in route (page layout stays in the app). */
export const getSitePage = cache(async function getSitePage(route: string, mode?: 'published'): Promise<SitePage | null> {
  return websiteFetch<SitePage | null>(
    `*[_type == "sitePage" && route == $route][0]{..., content[]{..., asset->{url}}, photos[]{_key, alt, caption, asset->{url}}}`,
    {route}, mode,
  );
});

// GROQ Queries

/**
 * Get the 3 most recent announcements
 */
export async function getLatestAnnouncements(): Promise<Announcement[]> {
  return websiteFetch<Announcement[]>(
    `*[_type == "announcement" && archived != true] | order(publishedAt desc)[0...3] {
      _id,
      title,
      slug,
      publishedAt,
      excerpt,
      mainImage,
      author
    }`
  );
}

/**
 * Get all announcements (for list page)
 */
export async function getAllAnnouncements(mode?: 'published'): Promise<Announcement[]> {
  return websiteFetch<Announcement[]>(
    `*[_type == "announcement" && archived != true] | order(publishedAt desc) {
      _id,
      title,
      slug,
      publishedAt,
      excerpt,
      mainImage,
      author
    }`,
    {}, mode,
  );
}

/**
 * Get a single announcement by slug
 */
export async function getAnnouncementBySlug(slug: string, mode?: 'published'): Promise<Announcement | null> {
  return websiteFetch<Announcement | null>(
    `*[_type == "announcement" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      publishedAt,
      excerpt,
      content[]{..., asset->{url}},
      mainImage,
      author
    }`,
    { slug }, mode
  );
}

export async function hasPublishedAnnouncement(slug: string): Promise<boolean> {
  return websiteFetch<boolean>(
    'defined(*[_type == "announcement" && slug.current == $slug && archived != true][0]._id)',
    {slug},
    'published',
  );
}

/**
 * Get featured upcoming events
 */
export async function getFeaturedEvents(): Promise<Event[]> {
  const now = new Date().toISOString();
  return websiteFetch<Event[]>(
    `*[_type == "event" && isFeatured == true && startDate > $now] | order(startDate asc) {
      _id,
      title,
      slug,
      eventType,
      startDate,
      endDate,
      location,
      description[]{..., asset->{url}},
      ticketLink,
      mainImage
    }`,
    { now }
  );
}

/**
 * Get all events
 */
export async function getAllEvents(mode?: 'published'): Promise<Event[]> {
  return websiteFetch<Event[]>(
    `*[_type == "event"] | order(startDate asc) {
      _id,
      title,
      slug,
      eventType,
      startDate,
      endDate,
      location,
      description[]{..., asset->{url}},
      ticketLink,
      isFeatured,
      mainImage
    }`,
    {}, mode,
  );
}

/**
 * Get a single event by slug
 */
export async function getEventBySlug(slug: string, mode?: 'published'): Promise<Event | null> {
  return websiteFetch<Event | null>(
    `*[_type == "event" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      eventType,
      startDate,
      endDate,
      location,
      description[]{..., asset->{url}},
      ticketLink,
      isFeatured,
      mainImage
    }`,
    { slug }, mode
  );
}

/**
 * Get all coaches
 */
export async function getAllCoaches(): Promise<Coach[]> {
  return websiteFetch<Coach[]>(
    `*[_type == "coach" && listed != false] | order(name asc) {
      _id,
      name,
      photo,
      bio,
      rink,
      psaRatings,
      specialties,
      email,
      phone
    }`
  );
}

/**
 * Get all board members
 */
export async function getAllBoardMembers(): Promise<BoardMember[]> {
  return websiteFetch<BoardMember[]>(
    `*[_type == "boardMember"] | order(order asc, name asc) {
      _id,
      name,
      role,
      photo,
      bio,
      order
    }`
  );
}

/**
 * Get a page by slug
 */
export async function getPageBySlug(slug: string, mode?: 'published'): Promise<Page | null> {
  return websiteFetch<Page | null>(
    `*[_type == "page" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      content[]{..., asset->{url}}
    }`,
    { slug }, mode
  );
}

/**
 * Get all pages (for generateStaticParams)
 */
export async function getAllPages(mode: 'published' = 'published'): Promise<Page[]> {
  return websiteFetch<Page[]>(
    `*[_type == "page" && defined(slug.current)] | order(title asc) {
      _id,
      title,
      slug
    }`,
    {}, mode,
  );
}

// Tests Passed

export interface TestPassed {
  _id: string;
  skaterName: string;
  testType: 'moves' | 'freeskate' | 'dance';
  testLevel: string;
  passedDate: string; // "YYYY-MM" — month and year only
  distinction?: 'none' | 'honors' | 'distinction';
}

/**
 * Get all tests passed records, ordered by date descending
 */
export async function getAllTestsPassed(): Promise<TestPassed[]> {
  return websiteFetch<TestPassed[]>(
    `*[_type == "testPassed"] | order(passedDate desc) {
      _id,
      skaterName,
      testType,
      testLevel,
      passedDate,
      distinction
    }`
  );
}

// ─── Navigation (singleton) ───────────────────────────────────────────────────

export async function getNavigation(): Promise<NavItem[]> {
  const result = await websiteFetch<{items?: NavItem[]} | null>(navigationQuery);
  return result?.items ?? [];
}
