import {defineField} from 'sanity'

export const websitePhoto = defineField({
  name: 'photo',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt', title: 'Alt text', type: 'string',
      description: 'Describe the image for people who can’t see it. Leave blank if it’s decorative.',
    }),
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
  ],
})
