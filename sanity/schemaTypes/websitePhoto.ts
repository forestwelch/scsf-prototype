import {defineField} from 'sanity'

export const websitePhoto = defineField({
  name: 'photo',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  description:
    'Upload a new file or Select one from the library. After you attach it to this field and publish, it appears where this field is used on the website. Images in the library are available to pick, but they do not show on the site until attached to a page, slide, or card.',
  fields: [
    defineField({
      name: 'alt', title: 'Alt text', type: 'string',
      description: 'Describe the image for people who can’t see it. Leave blank if it’s decorative.',
    }),
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
  ],
})
