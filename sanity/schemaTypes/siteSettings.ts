import {createElement} from "react";
import { defineField, defineType } from "sanity";

function usedIn(...locations: Array<{label: string; href: string}>) {
  return createElement("span", null, "Used in ", locations.map(({label, href}, index) =>
    createElement("span", {key: href}, index > 0 ? " · " : null,
      createElement("a", {href, target: "_blank", rel: "noopener noreferrer", style: {textDecoration: "underline"}}, label),
    ),
  ));
}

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
const collapsed = {collapsible: true, collapsed: true};

export default defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  // Singleton — only one document of this type should exist
  // @ts-expect-error — __experimental_actions is valid Sanity API but not in current TS types
  __experimental_actions: ["update", "publish"],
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
    defineField({ name: "orgName", title: "Organization Name", type: "string", fieldset: "organization", description: usedIn(footer, board) }),

    // --- Mailing address ---
    defineField({ name: "poBox", title: "PO Box Line", type: "string", fieldset: "organization", description: usedIn(footer, board, contact) }),
    defineField({ name: "mailingCityStateZip", title: "Mailing City, State ZIP", type: "string", fieldset: "organization", description: usedIn(footer, board, contact) }),

    defineField({
      name: "webmasterEmail",
      title: "Website Contact Email",
      type: "string",
      fieldset: "organization",
      description: usedIn(footer),
    }),

    // --- Social ---
    defineField({ name: "facebookUrl", title: "Facebook URL", type: "url", fieldset: "social", description: usedIn(footer, contact) }),
    defineField({ name: "instagramUrl", title: "Instagram URL", type: "url", fieldset: "social", description: usedIn(footer, contact) }),

    defineField({name: "facebookLabel", title: "Facebook link label", type: "string", fieldset: "social", description: usedIn(footer, contact)}),
    defineField({name: "instagramLabel", title: "Instagram link label", type: "string", fieldset: "social", description: usedIn(footer, contact)}),

    // --- Home rink ---
    defineField({ name: "venueName", title: "Venue Name", type: "string", fieldset: "rink", description: usedIn(footer, board, contact, iceTime) }),
    defineField({ name: "venueStreet", title: "Venue Street Address", type: "string", fieldset: "rink", description: usedIn(footer, board, contact, iceTime) }),
    defineField({ name: "venueCityStateZip", title: "Venue City, State ZIP", type: "string", fieldset: "rink", description: usedIn(footer, board, contact, iceTime) }),
    defineField({ name: "venuePhone", title: "Venue Phone", type: "string", fieldset: "rink", description: usedIn(footer, board, contact, iceTime) }),

    defineField({name: "entryEezeUrl", title: "EntryEeze URL", type: "url", fieldset: "registrations", description: usedIn(footer, competitions, registration)}),
    defineField({name: "emsUrl", title: "EMS Registration URL", type: "url", fieldset: "registrations", description: usedIn(footer, registration)}),

    defineField({name: "headerLogo", title: "Club logo", type: "image", fieldset: "header", description: usedIn(header)}),
    defineField({name: "headerLogoUrl", title: "Current logo address", hidden: ({document}) => Boolean((document?.headerLogo as {asset?: unknown} | undefined)?.asset), type: "url", fieldset: "header", description: usedIn(header), validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["https", "http"]})}),
    defineField({name: "headerLogoAlt", title: "Logo description for screen readers", type: "string", fieldset: "header"}),
    defineField({name: "headerTitle", title: "Club name, first line", type: "string", fieldset: "header"}),
    defineField({name: "headerSubtitle", title: "Club name, second line", type: "string", fieldset: "header"}),
    defineField({name: "footerContactHeading", title: "Contact heading", type: "string", fieldset: "footer", description: usedIn(footer)}),
    defineField({name: "footerLinksHeading", title: "Quick links heading", type: "string", fieldset: "footer"}),
    defineField({
      name: "footerLinks", title: "Quick links", type: "array", fieldset: "footer",
      of: [{type: "object", fields: [
        defineField({name: "label", title: "Link text", type: "string", validation: (Rule) => Rule.required()}),
        defineField({name: "href", title: "Link address", type: "url", validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ["http", "https"]})}),
      ], preview: {select: {title: "label", subtitle: "href"}}}],
    }),
    defineField({name: "footerSocialHeading", title: "Social and registration heading", type: "string", fieldset: "footer"}),
    defineField({name: "footerEntryEezeLabel", title: "EntryEeze link text", type: "string", fieldset: "footer"}),
    defineField({name: "footerEmsLabel", title: "EMS link text", type: "string", fieldset: "footer"}),
    defineField({name: "footerCopyrightText", title: "Copyright note", type: "string", fieldset: "footer"}),
    defineField({name: "footerPhoneLabel", title: "Phone label", type: "string", fieldset: "footer"}),
    defineField({name: "mobileMenuLabel", title: "Mobile menu accessibility label", type: "string", fieldset: "header"}),
    defineField({name: "openPdfLabel", title: "PDF link text", type: "string", fieldset: "pageTemplates", description: usedIn(calendar)}),
    defineField({name: "pdfTitle", title: "Default PDF title", type: "string", fieldset: "pageTemplates"}),
    defineField({name: "embedTitle", title: "Default embed title", type: "string", fieldset: "pageTemplates", description: "Used when an embed has no title."}),
    defineField({name: "customPageEmptyText", title: "Message on an empty custom page", type: "string", fieldset: "pageTemplates"}),
    defineField({name: "customPageBackLabel", title: "Back link on custom pages", type: "string", fieldset: "pageTemplates", description: usedIn(customPage)}),
    defineField({name: "customPageBackUrl", title: "Back link address on custom pages", type: "url", fieldset: "pageTemplates", validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["http", "https"]})}),
    defineField({name: "notFoundHeading", title: "Heading", type: "string", fieldset: "notFound", description: usedIn(missingPage)}),
    defineField({name: "notFoundMessage", title: "Message", type: "text", fieldset: "notFound"}),
    defineField({name: "notFoundHomeLabel", title: "Home link text", type: "string", fieldset: "notFound"}),
    defineField({name: "notFoundHomeUrl", title: "Home link address", type: "url", fieldset: "notFound", validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["http", "https"]})}),
    defineField({name: "notFoundNewsLabel", title: "News link text", type: "string", fieldset: "notFound"}),
    defineField({name: "notFoundNewsUrl", title: "News link address", type: "url", fieldset: "notFound", validation: (Rule) => Rule.uri({allowRelative: true, scheme: ["http", "https"]})}),
    defineField({name: "notFoundLinks", title: "Other links", type: "array", fieldset: "notFound", of: [{type: "object", fields: [
      defineField({name: "label", title: "Link text", type: "string", validation: (Rule) => Rule.required()}),
      defineField({name: "href", title: "Link address", type: "url", validation: (Rule) => Rule.required().uri({allowRelative: true, scheme: ["http", "https"]})}),
    ], preview: {select: {title: "label", subtitle: "href"}}}]}),

    // Hidden compatibility fields for documents created before page-specific editing.
    defineField({
      name: "membershipPageTitle",
      title: "Page Heading",
      type: "string",
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipPageIntro",
      title: "Intro below Membership heading",
      type: "text",
      rows: 3,
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipRenewalTitle",
      title: "Renewal Section Heading",
      type: "string",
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
    defineField({
      name: "membershipCategoriesIntro",
      title: "Membership Categories Intro",
      type: "string",
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipCategoriesTitle",
      title: "Membership Categories Heading",
      type: "string",
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipTransferNotice",
      title: "Transfer Fee Notice",
      type: "string",
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipQuestionHeading",
      title: "Questions Section Heading",
      type: "string",
      hidden: true,
      description: "Leave blank to use the current site copy.",
    }),
    defineField({
      name: "membershipQuestionText",
      title: "Questions Section Text",
      type: "string",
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
          defineField({name: "title", title: "Section Heading", type: "string", validation: (Rule) => Rule.required()}),
          defineField({name: "text", title: "Section Text", type: "text", rows: 3}),
          defineField({name: "linkLabel", title: "Link Label", type: "string"}),
          defineField({name: "linkUrl", title: "Link URL", type: "string", description: 'Internal path such as "/volunteer-commitment" or a full URL.'}),
        ],
        preview: {select: {title: "title", subtitle: "linkLabel"}},
      }],
      description: "One item per card. Leave empty to use the current three cards.",
    }),

    defineField({name: "eventsPageTitle", title: "Page Heading", type: "string", hidden: true,description: "Leave blank to use the current site copy."}),
    defineField({name: "eventsPageIntro", title: "Intro Text", type: "text", rows: 3, hidden: true,description: "Leave blank to use the current site copy."}),

    defineField({name: "announcementsPageTitle", title: "Page Heading", type: "string", hidden: true,description: "Leave blank to use the current site copy."}),
    defineField({name: "announcementsPageIntro", title: "Intro Text", type: "text", rows: 3, hidden: true,description: "Leave blank to use the current site copy."}),
    defineField({
      name: "announcementsShowNewsletterSignup",
      title: "Show Newsletter Signup",
      type: "boolean",
      hidden: true,
      initialValue: false,
      description: "Show the Zeffy newsletter signup form on the Announcements page. Set its URL under Zeffy Newsletter Signup Embed URL below.",
    }),
    defineField({
      name: "announcementsShowInstagram",
      title: "Show Instagram Link",
      type: "boolean",
      hidden: true,
      initialValue: false,
      description: "Show the Instagram URL above. Use the club's official profile URL in Social Media; the old setting points to a hashtag page.",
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
          defineField({name: "alt", title: "Alt text", type: "string", validation: (Rule) => Rule.required()}),
          defineField({name: "caption", title: "Caption", type: "string"}),
        ],
      }],
      description: "Upload or remove the photos shown between the page intro and the test filters.",
    }),

    defineField({
      name: "googleAnalyticsId",
      title: "Google Analytics 4 Measurement ID",
      type: "string",
      fieldset: "analytics",
      description: "Optional. Format: G-XXXXXXXXXX. Leave blank until the club provides its GA4 ID.",
      validation: (Rule) => Rule.regex(/^G-[A-Z0-9]+$/).warning("Expected a Google Analytics 4 ID in the format G-XXXXXXXXXX."),
    }),

    // These fields already contain the live Zeffy URLs in the production
    // singleton. Keep them in the schema so editors can update them in Studio.
    defineField({
      name: "zeffyDonateUrl",
      hidden: true,
      title: "Zeffy Donate Form Embed URL",
      type: "url",
      description: "The iframe src URL used by the Donate page.",
    }),
    defineField({
      name: "zeffyNewsletterUrl",
      hidden: true,
      title: "Zeffy Newsletter Signup Embed URL",
      type: "url",
      description: "The iframe src URL used by the newsletter archive page.",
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
    defineField({
      name: "mailchimpArchiveUrl",
      hidden: true,
      title: "Mailchimp Archive URL",
      type: "url",
      description: "Link to the full Mailchimp newsletter archive page",
    }),
    defineField({
      name: "currentNewsletterUrl",
      hidden: true,
      title: "Current Newsletter HTML URL",
      type: "url",
      description: "Vercel Blob URL for the current issue HTML file",
    }),
    defineField({
      name: "currentNewsletterLabel",
      hidden: true,
      title: "Current Newsletter Issue Label",
      type: "string",
      description: 'e.g. "Spring 2026"',
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});
