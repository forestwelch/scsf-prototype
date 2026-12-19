import {cache} from 'react';
import type {ContentCardGroups} from './content-cards';
import type {AboutPageSection, getTeamCallouts} from './page-layout';
import type {supportImages} from './site-images';
import type {siteSettingsDefaults} from './site-settings-defaults';
import type {aboutPageDefaults} from './about-page-defaults';
import type {HomeShortcuts, homePageDefaults} from './home-page-defaults';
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
  homeShortcuts?: HomeShortcuts;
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

const withAssets = '[]{..., asset->{url}}';
const pageIndexFields = '_id, title, slug';
const announcementFields = `${pageIndexFields}, publishedAt, excerpt, mainImage, author`;
const eventFields = `${pageIndexFields}, eventType, startDate, endDate, location, description${withAssets}, ticketLink`;
const activeAnnouncements = '*[_type == "announcement" && archived != true]';
const events = '*[_type == "event"] | order(startDate asc)';

export const getSitePage = cache((route: string, mode?: 'published') =>
  websiteFetch<SitePage | null>(
    `*[_type == "sitePage" && route == $route][0]{..., content${withAssets}, photos[]{_key, alt, caption, asset->{url}}}`,
    {route}, mode,
  ),
);

export function getLatestAnnouncements() {
  return websiteFetch<Announcement[]>(`${activeAnnouncements} | order(publishedAt desc)[0...3] {${announcementFields}}`);
}

export function getAllAnnouncements(mode?: 'published') {
  return websiteFetch<Announcement[]>(`${activeAnnouncements} | order(publishedAt desc) {${announcementFields}}`, {}, mode);
}

export function getAnnouncementBySlug(slug: string, mode?: 'published') {
  return websiteFetch<Announcement | null>(
    `*[_type == "announcement" && slug.current == $slug][0] {${announcementFields}, content${withAssets}}`, {slug}, mode,
  );
}

export function hasPublishedAnnouncement(slug: string) {
  return websiteFetch<boolean>(
    'defined(*[_type == "announcement" && slug.current == $slug && archived != true][0]._id)', {slug}, 'published',
  );
}

export function getFeaturedEvents() {
  return websiteFetch<Event[]>(
    `*[_type == "event" && isFeatured == true && startDate > $now] | order(startDate asc) {${eventFields}, mainImage}`,
    {now: new Date().toISOString()},
  );
}

export function getAllEvents(mode?: 'published') {
  return websiteFetch<Event[]>(`${events} {${eventFields}, isFeatured, mainImage}`, {}, mode);
}

export function getEventBySlug(slug: string, mode?: 'published') {
  return websiteFetch<Event | null>(
    `*[_type == "event" && slug.current == $slug][0] {${eventFields}, isFeatured, mainImage}`, {slug}, mode,
  );
}

export function getAllCoaches() {
  return websiteFetch<Coach[]>(
    '*[_type == "coach" && listed != false] | order(name asc) {_id, name, photo, bio, rink, psaRatings, specialties, email, phone}',
  );
}

export function getAllBoardMembers() {
  return websiteFetch<BoardMember[]>('*[_type == "boardMember"] | order(order asc, name asc) {_id, name, role, photo, bio, order}');
}

export function getPageBySlug(slug: string, mode?: 'published') {
  return websiteFetch<Page | null>(
    `*[_type == "page" && slug.current == $slug][0] {${pageIndexFields}, content${withAssets}}`, {slug}, mode,
  );
}

export function getAllPages(mode: 'published' = 'published') {
  return websiteFetch<Page[]>(`*[_type == "page" && defined(slug.current)] | order(title asc) {${pageIndexFields}}`, {}, mode);
}

export interface TestPassed {
  _id: string;
  skaterName: string;
  testType: 'moves' | 'freeskate' | 'dance';
  testLevel: string;
  passedDate: string; // "YYYY-MM" — month and year only
  distinction?: 'none' | 'honors' | 'distinction';
}

export function getAllTestsPassed() {
  return websiteFetch<TestPassed[]>(
    '*[_type == "testPassed"] | order(passedDate desc) {_id, skaterName, testType, testLevel, passedDate, distinction}',
  );
}

export async function getNavigation(): Promise<NavItem[]> {
  const result = await websiteFetch<{items?: NavItem[]} | null>(navigationQuery);
  return result?.items ?? [];
}
