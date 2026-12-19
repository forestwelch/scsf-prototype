import {WebsiteDocumentInput} from '../components/WebsiteDocumentInput'
import { defineField, defineType } from "sanity";

export default defineType({
  name: "coach",
  title: "Coaches",
  type: "document",
  components: {input: WebsiteDocumentInput},
  fields: [
    defineField({
      name: "listed",
      title: "Show in the public directory",
      description: "Turn off and publish to hide this coach from Resources and SCSF Coaches. The record stays in Studio.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "name",
        maxLength: 96,
      },
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "array",
      description: 'Coach biography. Older records also store the rink and PSA ratings here; use the fields below for those columns.',
      of: [{ type: "block" }],
    }),
    defineField({
      name: "rink",
      title: "Rink",
      type: "string",
      description: "Shown in the Rink column on the coaches page. Leave blank to use the value stored in older Bios.",
    }),
    defineField({
      name: "psaRatings",
      title: "PSA ratings",
      type: "string",
      description: "Shown in the PSA Ratings column on the coaches page. Leave blank to use the value stored in older Bios.",
    }),
    defineField({
      name: "specialties",
      title: "Specialties",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
    }),
    defineField({
      name: "phone",
      title: "Phone",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "name",
      media: "photo",
      listed: "listed",
    },
    prepare: ({title, media, listed}) => ({title, media, subtitle: listed === false ? "Hidden from the website" : undefined}),
  },
});
