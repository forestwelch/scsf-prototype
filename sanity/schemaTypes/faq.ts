import {field, required, websiteDocument} from './fields'
import { defineType } from "sanity";

const FAQ_CATEGORIES = [
  "Membership",
  "Testing",
  "Competitions",
  "Ice Time & Rink",
  "Teams & Programs",
  "General",
];

export default defineType({
  name: "faq",
  title: "FAQs",
  ...websiteDocument,
  fields: [
    field.string("question", "Question", {validation: required}),
    field.text("answer", "Answer", {rows: 4, validation: required}),
    field.string("category", "Category", {
      options: {
        list: FAQ_CATEGORIES.map((c) => ({ title: c, value: c })),
      },
      validation: required,
    }),
    field.number("order", "Order within category", {description: "Lower numbers appear first", initialValue: 99}),
  ],
  orderings: [
    {
      name: "categoryOrder",
      title: "Category + Order",
      by: [
        { field: "category", direction: "asc" },
        { field: "order", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { title: "question", subtitle: "category" },
  },
});
