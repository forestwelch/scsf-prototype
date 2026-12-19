import {richContent, generatedSlug, field, required, websiteDocument} from './fields'
import { defineField, defineType } from "sanity";
import {websitePhoto} from './websitePhoto';

export default defineType({
  name: "event",
  title: "Events",
  ...websiteDocument,
  fields: [
    field.string("title", "Title", {validation: required}),
    generatedSlug('title', required),
    field.string("eventType", "Event Type", {
      options: {
        list: [
          { title: "Annual Gala", value: "gala" },
          { title: "Competition (Skate SF)", value: "competition" },
          { title: "Test Session", value: "testSession" },
          { title: "Other", value: "other" },
        ],
      },
      validation: required,
    }),
    field.datetime("startDate", "Start Date", {validation: required}),
    field.datetime("endDate", "End Date"),
    field.string("location", "Location"),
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
      description: 'Click "+" below the text to add a paragraph, heading, inline image, PDF, or embed. This text appears on the event detail page.',
      of: richContent,
    }),
    field.url("ticketLink", "Ticket/Registration Link"),
    field.boolean("isFeatured", "Feature on Homepage", {initialValue: false}),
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
