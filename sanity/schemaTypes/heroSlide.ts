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
      validation: (rule) => rule.custom((value, {document}) => {
        const hasAsset = Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset)
        if (hasAsset) return true
        if (!value) return 'Choose a slide image or enter an image address.'
        if (value.includes('drive.google.com/file/') && value.includes('/view')) {
          return 'Google Drive viewer links cannot display as slide images. Upload the image to Slide image instead, or paste a direct image file URL.'
        }
        return true
      }),
    }),
    field.string("imageAlt", "Image alt text", {
      description: 'Describe the slide image for people who can’t see it. Leave blank only if it is decorative.',
    }),
    field.string("ctaLabel", "Button text", {
      description: 'This button appears only on this slide. To change the shared button, go to Pages → Home → Button on every slide.',
      validation: (rule) => rule.custom((value, {document}) => {
        const ctaHref = document?.ctaHref
        if (value?.trim() && !(typeof ctaHref === 'string' && ctaHref.trim())) return 'Enter a button destination, or this button will not appear.'
        return true
      }),
    }),
    field.string("ctaHref", "Button destination", {
      description: 'Enter a page path such as /programs or a full web address. Leave both button fields blank to hide this button.',
      validation: (rule) => rule.custom((value, {document}) => {
        const ctaLabel = document?.ctaLabel
        if (value?.trim() && !(typeof ctaLabel === 'string' && ctaLabel.trim())) return 'Enter button text, or this button will not appear.'
        return true
      }),
    }),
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
    select: { title: "headline", subtitle: "category", media: "backgroundImage", order: "order", active: "active" },
    prepare({title, subtitle, media, order, active}) {
      return {
        title,
        subtitle: [active ? null : 'Hidden', order == null ? 'No position set' : `Position ${order}`, subtitle].filter(Boolean).join(' · '),
        media,
      }
    },
  },
});
