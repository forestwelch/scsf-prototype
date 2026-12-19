import {displayOrder, field, required, websiteDocument} from './fields'
import { defineType } from "sanity";

export default defineType({
  name: "boardMember",
  title: "Board Members",
  ...websiteDocument,
  fields: [
    field.string("name", "Name", {validation: required}),
    field.string("role", "Role", {validation: required}),
    field.image("photo", "Photo", {
      options: {
        hotspot: true,
      },
    }),
    field.text("bio", "Bio", {rows: 4}),
    field.number("order", "Display Order", {validation: (Rule) => Rule.required().min(0)}),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "role",
      media: "photo",
    },
  },
  orderings: [displayOrder],
});
