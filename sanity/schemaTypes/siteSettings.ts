import {field, required} from './fields'
import {createElement} from "react";
import { defineField, defineType } from "sanity";

function usedIn(...locations: Array<{label: string; href: string}>) {
  return createElement("span", null, "Used in ", locations.map(({label, href}, index) =>
    createElement("span", {key: href}, index > 0 ? " · " : null,
      createElement("a", {href, target: "_blank", rel: "noopener noreferrer", style: {textDecoration: "underline"}}, label),
    ),
  ));
}

const news = {label: "Announcements", href: "/announcements"};
const newsletter = {label: "Newsletter archive", href: "/the-inside-edge-newsletter-archive"};
const membership = {label: "Membership", href: "/membership"};
const footer = {label: "Site footer", href: "/#website-footer"};
const header = {label: "Site header", href: "/#website-menu"};
const board = {label: "Board & Contacts", href: "/about#board"};
const contact = {label: "Contact", href: "/contact"};
const iceTime = {label: "Ice Time", href: "/resources#ice-time"};
const registration = {label: "Competition Resources", href: "/resources#competition"};
const competitions = {label: "Programs · Competitions", href: "/programs#competitions"};
const calendar = {label: "CCIA Calendar", href: "/ccia-calendar"};
const customPage = {label: "Club Bylaws", href: "/club-bylaws"};
const missingPage = {label: "Missing page preview", href: "/preview/page-not-found"};
const collapsed = {collapsible: true, collapsed: false};

const settingsGroups: Record<string, string> = {
  header: 'links', footer: 'links', registrations: 'links',
  pageTemplates: 'labels', notFound: 'labels', analytics: 'tracking',
};

export default defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  // Singleton — only one document of this type should exist
  // @ts-expect-error — __experimental_actions is valid Sanity API but not in current TS types
  __experimental_actions: ["update", "publish"],
  groups: [
    {name: 'club', title: 'Club details', default: true},
    {name: 'links', title: 'Header, footer and links'},
    {name: 'labels', title: 'Shared page labels'},
    {name: 'tracking', title: 'Analytics'},
  ],
  fieldsets: [
    {name: "organization", title: "Club contact and mailing address"},
    {name: "social", title: "Social links"},
    {name: "rink", title: "Home rink", options: collapsed},
    {name: "registrations", title: "Registration links", options: collapsed},
    {name: "header", title: "Site header", options: collapsed},
    {name: "footer", title: "Site footer", options: collapsed},
    {name: "pageTemplates", title: "Shared page wording", options: collapsed},
    {name: "notFound", title: "Page not found", options: collapsed},
    {name: "analytics", title: "Analytics", options: collapsed},
  ],
  fields: [
    // --- Org identity ---
    field.string("orgName", "Organization Name", {fieldset: "organization", description: usedIn(footer, board, contact)}),

    // --- Mailing address ---
    field.string("poBox", "PO Box Line", {fieldset: "organization", description: usedIn(footer, board, contact)}),
    field.string("mailingCityStateZip", "Mailing City, State ZIP", {
      fieldset: "organization",
      description: usedIn(footer, board, contact),
    }),

    field.string("webmasterEmail", "Website Contact Email", {
      fieldset: "organization",
      description: createElement("span", null,
        "Sole recipient for messages sent from the Contact form. ",
        usedIn(footer, contact),
      ),
      validation: (Rule) => Rule.email(),
    }),

    // --- Social ---
    field.url("facebookUrl", "Facebook URL", {fieldset: "social", description: usedIn(footer, contact)}),
    field.url("instagramUrl", "Instagram URL", {fieldset: "social", description: usedIn(footer, contact, news)}),

    field.string("facebookLabel", "Facebook link label", {fieldset: "social", description: usedIn(footer, contact)}),
    field.string("instagramLabel", "Instagram link label", {fieldset: "social", description: usedIn(footer, contact)}),

    // --- Home rink ---
    field.string("venueName", "Venue Name", {fieldset: "rink", description: usedIn(footer, board, contact, iceTime)}),
    field.string("venueStreet", "Venue Street Address", {fieldset: "rink", description: usedIn(footer, board, contact, iceTime)}),
    field.string("venueCityStateZip", "Venue City, State ZIP", {
      fieldset: "rink",
      description: usedIn(footer, board, contact, iceTime),
    }),
    field.string("venuePhone", "Venue Phone", {fieldset: "rink", description: usedIn(footer, board, contact, iceTime)}),

    field.url("entryEezeUrl", "EntryEeze URL", {fieldset: "registrations", description: usedIn(footer, membership, registration)}),
    field.url("emsUrl", "EMS Registration URL", {fieldset: "registrations", description: usedIn(footer, competitions, registration)}),

    field.image("headerLogo", "Club logo", {fieldset: "header", description: usedIn(header)}),
    field.url("headerLogoUrl", "Current logo address", {
      hidden: ({document}) => Boolean((document?.headerLogo as {asset?: unknown} | undefined)?.asset),
      fieldset: "header",
      description: usedIn(header),
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["https", "http"]}),
    }),
    field.string("headerLogoAlt", "Logo description for screen readers", {fieldset: "header"}),
    field.string("headerTitle", "Club name, first line", {fieldset: "header"}),
    field.string("headerSubtitle", "Club name, second line", {fieldset: "header"}),
    field.string("footerContactHeading", "Contact heading", {fieldset: "footer", description: usedIn(footer)}),
    field.string("footerLinksHeading", "Footer navigation label for screen readers", {fieldset: "footer"}),
    defineField({
      name: "footerLinks", title: "Footer navigation links", type: "array", fieldset: "footer",
      of: [{type: "object", fields: [
        field.string("label", "Link text", {validation: required}),
        field.url("href", "Link address", {validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ["http", "https"]})}),
      ], preview: {select: {title: "label", subtitle: "href"}}}],
    }),
    field.string("footerSocialHeading", "Social and registration heading", {fieldset: "footer"}),
    field.string("footerEntryEezeLabel", "EntryEeze link text", {fieldset: "footer"}),
    field.string("footerEmsLabel", "EMS link text", {fieldset: "footer"}),
    field.string("footerCopyrightText", "Copyright note", {fieldset: "footer"}),
    field.string("footerPhoneLabel", "Phone label", {fieldset: "footer"}),
    field.string("mobileMenuLabel", "Mobile menu button text", {fieldset: "header", description: "Appears beside the menu icon on phones."}),
    field.string("mobileMenuAccessibleLabel", "Mobile menu button accessibility label", {fieldset: "header"}),
    field.string("desktopNavigationLabel", "Desktop navigation accessibility label", {fieldset: "header"}),
    field.string("mobileNavigationLabel", "Mobile navigation accessibility label", {fieldset: "header"}),
    field.string("siteTitle", "Site name in browser titles", {
      fieldset: "pageTemplates",
      description: "Appears after the title on event details and custom pages.",
    }),
    field.string("previewPdfLabel", "PDF preview button text", {fieldset: "pageTemplates"}),
    field.string("openPdfLabel", "PDF link text", {fieldset: "pageTemplates", description: usedIn(calendar)}),
    field.string("pdfTitle", "Default PDF title", {fieldset: "pageTemplates"}),
    field.number("embedHeight", "Default embed height", {fieldset: "pageTemplates", validation: (Rule) => Rule.positive().integer()}),
    field.string("embedTitle", "Default embed title", {fieldset: "pageTemplates", description: "Used when an embed has no title."}),
    field.string("customPageEmptyText", "Message on an empty custom page", {fieldset: "pageTemplates"}),
    field.string("customPageBackLabel", "Back link on custom pages", {fieldset: "pageTemplates", description: usedIn(customPage)}),
    field.url("customPageBackUrl", "Back link address on custom pages", {
      fieldset: "pageTemplates",
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["http", "https"]}),
    }),
    field.string("notFoundSeoTitle", "Browser title", {fieldset: "notFound"}),
    field.string("notFoundHeading", "Heading", {fieldset: "notFound", description: usedIn(missingPage)}),
    field.text("notFoundMessage", "Message", {fieldset: "notFound"}),
    field.string("notFoundHomeLabel", "Home link text", {fieldset: "notFound"}),
    field.url("notFoundHomeUrl", "Home link address", {
      fieldset: "notFound",
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["http", "https"]}),
    }),
    field.string("notFoundNewsLabel", "News link text", {fieldset: "notFound"}),
    field.url("notFoundNewsUrl", "News link address", {
      fieldset: "notFound",
      validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["http", "https"]}),
    }),
    defineField({name: "notFoundLinks", title: "Other links", type: "array", fieldset: "notFound", of: [{type: "object", fields: [
      field.string("label", "Link text", {validation: required}),
      field.url("href", "Link address", {validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ["http", "https"]})}),
    ], preview: {select: {title: "label", subtitle: "href"}}}]}),

    // Hidden compatibility fields for documents created before page-specific editing.
    field.string("membershipPageTitle", "Page Heading", {hidden: true, description: "Leave blank to use the current site copy."}),
    field.text("membershipPageIntro", "Intro below Membership heading", {
      rows: 3,
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    field.string("membershipRenewalTitle", "Renewal Section Heading", {
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipRenewalParagraphs",
      title: "Renewal Section Paragraphs",
      type: "array",
      hidden: true,
      of: [{type: "text", rows: 3}],
      description: "One paragraph per item. Leave empty to use the current site copy.",
    }),
    defineField({
      name: "membershipRenewalChecklist",
      title: "Renewal Checklist",
      type: "array",
      hidden: true,
      of: [{type: "string"}],
      description: "One checklist item per line. Leave empty to use the current site copy.",
    }),
    field.string("membershipCategoriesIntro", "Membership Categories Intro", {
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    field.string("membershipCategoriesTitle", "Membership Categories Heading", {
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    field.string("membershipTransferNotice", "Transfer Fee Notice", {
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    field.string("membershipQuestionHeading", "Questions Section Heading", {
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    field.string("membershipQuestionText", "Questions Section Text", {
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipInfoSections",
      title: "Volunteer, Conduct & Safety Sections",
      type: "array",
      hidden: true,
      of: [{
        type: "object",
        fields: [
          field.string("title", "Section Heading", {validation: required}),
          field.text("text", "Section Text", {rows: 3}),
          field.string("linkLabel", "Link Label"),
          field.string("linkUrl", "Link URL", {description: 'Internal path such as "/volunteer-commitment" or a full URL.'}),
        ],
        preview: {select: {title: "title", subtitle: "linkLabel"}},
      }],
      description: "One item per card. Leave empty to use the current three cards.",
    }),

    field.string("eventsPageTitle", "Page Heading", {hidden: true, description: "Leave blank to use the current site copy."}),
    field.text("eventsPageIntro", "Intro Text", {rows: 3, hidden: true, description: "Leave blank to use the current site copy."}),

    field.string("announcementsPageTitle", "Page Heading", {hidden: true, description: "Leave blank to use the current site copy."}),
    field.text("announcementsPageIntro", "Intro Text", {
      rows: 3,
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "testsPassedPhotos",
      title: "Photos above the test records",
      type: "array",
      hidden: true,
      of: [{
        type: "image",
        options: {hotspot: true},
        fields: [
          field.string("alt", "Alt text", {validation: required}),
          field.string("caption", "Caption"),
        ],
      }],
      description: "Upload or remove the photos shown between the page intro and the test filters.",
    }),

    field.string("googleAnalyticsId", "Google Analytics 4 Measurement ID", {
      fieldset: "analytics",
      description: "Optional. Format: G-XXXXXXXXXX. Leave blank until the club provides its GA4 ID.",
      validation: (Rule) => Rule.regex(/^G-[A-Z0-9]+$/).warning("Expected a Google Analytics 4 ID in the format G-XXXXXXXXXX."),
    }),

    field.string('googleTagManagerId', 'Google Tag Manager container ID', {
      fieldset: 'analytics',
      description: 'Enter the container ID, starting with GTM-. If set, this container manages analytics tags.',
      validation: (Rule) => Rule.regex(/^GTM-[A-Z0-9]+$/),
    }),

    field.url("zeffyDonateUrl", "Zeffy Donate Form Embed URL", {
      hidden: true,
      description: "The iframe src URL used by the Donate page.",
    }),
    field.url("zeffyNewsletterUrl", "Newsletter signup form address", {
      fieldset: "social",
      description: usedIn(news, newsletter),
    }),

    // --- Embeds / external tools ---
    defineField({
      name: "embeds",
      hidden: true,
      title: "Embeds",
      type: "array",
      description:
        'Optional named embeds for code-defined site slots. The dedicated Zeffy fields above are the usual controls for the Donate and newsletter forms; only add a slot override if a developer asks. For a form inside regular page content, use an "Embed" block in that page instead.',
      of: [{ type: "embed" }],
    }),
    field.url("mailchimpArchiveUrl", "Mailchimp Archive URL", {
      hidden: true,
      description: "Link to the full Mailchimp newsletter archive page",
    }),
    field.url("currentNewsletterUrl", "Current Newsletter HTML URL", {
      hidden: true,
      description: "Vercel Blob URL for the current issue HTML file",
    }),
    field.string("currentNewsletterLabel", "Current Newsletter Issue Label", {hidden: true, description: 'e.g. "Spring 2026"'}),
  ].map((entry) => ({
    ...entry,
    group: settingsGroups[entry.fieldset] ?? 'club',
  })),
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});
