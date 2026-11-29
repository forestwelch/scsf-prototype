import {WebsiteDocumentInput} from '../components/WebsiteDocumentInput'
import { defineField, defineType } from "sanity";

export default defineType({
  name: "heroSlide",
  title: "Hero Slides",
  type: "document",
  components: {input: WebsiteDocumentInput},
  fields: [
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
    }),
    defineField({
      name: "category",
      title: "Category Tag",
      type: "string",
      description: "Small label shown above the headline (e.g. 'Competition', 'Annual Gala')",
    }),
    defineField({
      name: "backgroundImage",
      title: "Slide image",
      type: "image",
      options: {hotspot: true},
      description:
        'Upload a new file or Select one from the Image library. This image becomes the slide background after you publish. To replace an older slide that uses a URL, upload a file here and clear the current image address.',
    }),
    defineField({
      name: "imageUrl",
      title: "Current image address",
      type: "url",
      description: 'Older slides use this address as the background image. Paste a direct image file URL. Google Drive viewer links do not work here.',
      hidden: ({document}) => Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset),
      validation: (rule) => rule.custom((value, {document}) =>
        !!value || Boolean((document?.backgroundImage as {asset?: unknown} | undefined)?.asset) || 'Choose a slide image or enter an image address.',
      ),
    }),
    defineField({
      name: "imageAlt",
      title: "Image alt text",
      type: "string",
      description: 'Describe the slide image for people who can’t see it. Leave blank only if it is decorative.',
    }),
    defineField({
      name: "ctaLabel",
      title: "Primary CTA Label",
      type: "string",
      description: 'e.g. "Learn More"',
    }),
    defineField({
      name: "ctaHref",
      title: "Primary CTA Link",
      type: "string",
      description: 'Internal path (e.g. "/programs") or external URL',
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first",
      initialValue: 99,
    }),
    defineField({
      name: "active",
      title: "Active",
      type: "boolean",
      description: "Uncheck to hide this slide without deleting it",
      initialValue: true,
    }),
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
