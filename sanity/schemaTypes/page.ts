import { defineField, defineType, getPublishedId } from "sanity";
import {isReservedPageSlug} from "@/lib/website-pages";
import {PageEditorInput} from "../components/PageEditorInput";
import {websitePhoto} from "./websitePhoto";
import {apiVersion} from "../env";

export default defineType({
  name: "page",
  title: "Custom page",
  type: "document",
  components: { input: PageEditorInput },
  fields: [
    // Kept hidden for compatibility with the legacy WordPress import. Navigation
    // is now managed in the dedicated Navigation singleton; this old value is
    // intentionally not presented as an active editor control.
    defineField({
      name: "showInNav",
      title: "Legacy show in navigation flag",
      type: "boolean",
      hidden: true,
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Page address",
      description: "Choose Generate to make an address from the title. After publishing, changing the address can break links people already use.",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required().custom(async (value, {document, getClient}) => {
        const slug = value?.current;
        if (!slug) return true;
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          return "Use lowercase letters, numbers, and single hyphens between words.";
        }
        if (!isReservedPageSlug(slug)) return true;

        // Allow edits to imported documents that already use a built-in path.
        const currentSlug = document?._id
          ? await getClient({apiVersion}).withConfig({useCdn: false, perspective: "published"})
              .fetch<string | null>('*[_type == "page" && _id == $id][0].slug.current', {
                id: getPublishedId(document._id),
              })
          : null;
        return currentSlug === slug || "This address is already used by the website. Choose a different one.";
      }),
    }),
    defineField({
      name: "content",
      title: "Content",
      type: "array",
      description:
        'Write and format text here. To add an image, PDF, or embed between paragraphs, place your cursor where it should appear and use Insert (+) in the editor toolbar. Images you upload to the Image library are available to select, but they appear on the site only after you attach them here and publish.',
      of: [
        { type: "block" },
        {...websitePhoto, name: "image"},
        {
          type: "file",
          options: {accept: "application/pdf"},
          fields: [
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
              description: "Shown above the PDF viewer.",
            }),
          ],
        },
        { type: "embed" },
      ],
    }),
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug.current",
    },
    prepare(selection) {
      const { title, slug } = selection;
      return {
        title,
        subtitle: slug ? `/${slug}` : "No page address yet",
      };
    },
  },
});
