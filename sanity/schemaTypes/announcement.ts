import {richContent, generatedSlug, field, required, websiteDocument} from './fields'
import { defineField, defineType } from "sanity";

export default defineType({
  name: "announcement",
  title: "Announcements",
  ...websiteDocument,
  fields: [
    field.string("title", "Title", {validation: required}),
    generatedSlug('title', required),
    field.datetime("publishedAt", "Published at", {validation: required}),
    field.text("excerpt", "Excerpt", {rows: 3}),
    field.image("mainImage", "Main Image", {
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "content",
      title: "Content",
      type: "array",
      description: 'Click "+" below the text to add a paragraph, heading, inline image, PDF, or embed.',
      of: richContent,
    }),
    field.string("author", "Author", {initialValue: "Webmaster"}),
    field.boolean("archived", "Archived", {
      description: "Archived posts are hidden from the public announcements page.",
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: "title",
      date: "publishedAt",
    },
    prepare(selection) {
      const { title, date } = selection;
      return {
        title,
        subtitle: date ? new Date(date).toLocaleDateString() : "No date",
      };
    },
  },
});
