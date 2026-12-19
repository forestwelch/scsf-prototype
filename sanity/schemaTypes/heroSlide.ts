import {field, required, websiteDocument} from './fields'
import { defineType } from "sanity";

export default defineType({
  name: "heroSlide",
  title: "Hero Slides",
  ...websiteDocument,
  fields: [
    field.string("headline", "Headline", {validation: required}),
    field.string("subtitle", "Subtitle"),
    field.string("category", "Category Tag", {description: "Small label shown above the headline (e.g. 'Competition', 'Annual Gala')"}),
    field.image("backgroundImage", "Slide image", {
      options: {hotspot: true},
      description:
        'Upload a new file or Select one from the Image library. This image becomes the slide background after you publish. To replace an older slide that uses a URL, upload a file here and clear the current image address.',
    }),
    field.url("imageUrl", "Current image address", {
      description: 'Older slides use this address as the background image. Paste a direct image file URL. Google Drive viewer links do not work here.',
      hidden: ({document}) => Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset),
      validation: (rule) => rule.custom((value, {document}) =>
        !!value || Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset) || 'Choose a slide image or enter an image address.',
      ),
    }),
    field.string("imageAlt", "Image alt text", {
      description: 'Describe the slide image for people who can’t see it. Leave blank only if it is decorative.',
    }),
    field.string("ctaLabel", "Primary CTA Label", {description: 'e.g. "Learn More"'}),
    field.string("ctaHref", "Primary CTA Link", {description: 'Internal path (e.g. "/programs") or external URL'}),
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
