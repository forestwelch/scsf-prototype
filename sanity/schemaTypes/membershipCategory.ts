import {displayOrder, field, required, websiteDocument} from './fields'
import { defineField, defineType } from "sanity";

export default defineType({
  name: "membershipCategory",
  title: "Membership Categories",
  ...websiteDocument,
  fields: [
    field.string("name", "Category Name", {validation: required}),
    field.string("price", "Price", {description: 'e.g. "$135"', validation: required}),
    field.string("ageGroup", "Age / Eligibility", {description: 'e.g. "18 and over" or "Under 18"'}),
    field.boolean("highlight", "Highlight (featured tier)", {initialValue: false, description: "Shown with a blue accent card"}),
    defineField({
      name: "features",
      title: "Features / Benefits",
      type: "array",
      of: [{ type: "string" }],
      description: "One benefit per line",
    }),
    field.number("order", "Display Order", {
      initialValue: 99,
      description: "Lower numbers appear first. Leave 99 to place a category at the end.",
    }),
  ],
  orderings: [displayOrder],
  preview: {
    select: { title: "name", subtitle: "price" },
  },
});
