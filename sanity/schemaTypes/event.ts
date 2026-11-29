import {WebsiteDocumentInput} from '../components/WebsiteDocumentInput'
import { defineField, defineType } from "sanity";
import {websitePhoto} from './websitePhoto';

export default defineType({
  name: "event",
  title: "Events",
  type: "document",
  components: {input: WebsiteDocumentInput},
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "eventType",
      title: "Event Type",
      type: "string",
      options: {
        list: [
          { title: "Annual Gala", value: "gala" },
          { title: "Competition (Skate SF)", value: "competition" },
          { title: "Test Session", value: "testSession" },
          { title: "Other", value: "other" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "startDate",
      title: "Start Date",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "endDate",
      title: "End Date",
      type: "datetime",
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
    }),
    defineField({
      ...websitePhoto,
      name: "mainImage",
      title: "Card image",
      description: 'Upload a new file or Select one from the Image library. This image appears on the event card and the event page after you publish.',
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      description: 'Click "+" below the text to add a paragraph, heading, inline image, or embed. This text appears on the event detail page.',
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "Alt text", type: "string" }),
            defineField({ name: "caption", title: "Caption (optional)", type: "string" }),
          ],
        },
        { type: "embed" },
      ],
    }),
    defineField({
      name: "ticketLink",
      title: "Ticket/Registration Link",
      type: "url",
    }),
    defineField({
      name: "isFeatured",
      title: "Feature on Homepage",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: "title",
      eventType: "eventType",
      date: "startDate",
    },
    prepare(selection) {
      const { title, eventType, date } = selection;
      return {
        title,
        subtitle: `${eventType} - ${date ? new Date(date).toLocaleDateString() : "No date"}`,
      };
    },
  },
});
