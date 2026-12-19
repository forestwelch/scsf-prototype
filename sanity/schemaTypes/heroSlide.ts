import {field, required, websiteDocument} from './fields'
import { defineType } from "sanity";

export default defineType({
  name: "heroSlide",
  title: "Home page slides",
  ...websiteDocument,
  fields: [
    field.string("headline", "Headline", {validation: required}),
    field.string("subtitle", "Subtitle"),
    field.string("category", "Category Tag", {description: "Optional label below the headline (e.g. 'Competition', 'Annual Gala')"}),
    field.image("backgroundImage", "Slide image", {
      options: {hotspot: true},
      description:
        'Upload a photo or choose one from the library. Set the hotspot on the skater, then preview on a phone and a wide screen. This photo takes priority over the image address.',
    }),
    field.url("imageUrl", "Current image address", {
      description: 'Older slides use this address as the slide photo. Paste a direct image file URL. Google Drive viewer links do not work here.',
      hidden: ({document}) => Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset),
      validation: (rule) => rule.custom((value, {document}) =>
        !!value || Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset) || 'Choose a slide image or enter an image address.',
      ),
    }),
    field.string("imageAlt", "Image alt text", {
      description: 'Describe the slide image for people who can’t see it. Leave blank only if it is decorative.',
    }),
    field.string("ctaLabel", "Button text", {description: 'e.g. "Learn More"'}),
    field.string("ctaHref", "Button destination", {description: 'Internal path (e.g. "/programs") or external URL'}),
    field.number("order", "Display Order", {description: "Lower numbers appear first", initialValue: 99}),
    field.boolean("active", "Active", {description: "Uncheck to hide this slide without deleting it", initialValue: true}),
  ],
  orderings: [
    {
      name: "orderAsc",
      title: "Display Order",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "headline", subtitle: "category", media: "backgroundImage" },
  },
});
