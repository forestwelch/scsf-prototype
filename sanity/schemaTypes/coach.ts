import {generatedSlug, field, required, websiteDocument} from './fields'
import { defineField, defineType } from "sanity";

export default defineType({
  name: "coach",
  title: "Coaches",
  ...websiteDocument,
  fields: [
    field.boolean("listed", "Show in the public directory", {
      description: "Turn off and publish to hide this coach from Resources and SCSF Coaches. The record stays in Studio.",
      initialValue: true,
    }),
    field.string("name", "Name", {validation: required}),
    generatedSlug('name'),
    field.image("photo", "Photo", {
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
    field.string("rink", "Rink", {
      description: "Shown in the Rink column on the coaches page. Leave blank to use the value stored in older Bios.",
    }),
    field.string("psaRatings", "PSA ratings", {
      description: "Shown in the PSA Ratings column on the coaches page. Leave blank to use the value stored in older Bios.",
    }),
    defineField({
      name: "specialties",
      title: "Specialties",
      type: "array",
      of: [{ type: "string" }],
    }),
    field.string("email", "Email"),
    field.string("phone", "Phone"),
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
