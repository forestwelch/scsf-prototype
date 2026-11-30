import {defineArrayMember, defineField, defineType} from 'sanity'
import {websitePhoto} from './websitePhoto'

export const contentCard = defineType({
  name: 'contentCard',
  title: 'Card',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Card heading', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'subtitle', title: 'Subtitle', type: 'string'}),
    defineField({
      ...websitePhoto,
      name: 'image',
      title: 'Image or icon',
      fields: [],
      description:
        'Upload a file or Select one from the Image library. This image appears on this card after you publish. Images in the library do not show on the site until attached to a card, slide, or page.',
    }),
    defineField({
      name: 'currentImageUrl', title: 'Existing image address', type: 'url',
      hidden: ({parent}) => !parent?.currentImageUrl || Boolean(parent?.image?.asset),
      description:
        'A legacy image address kept for older cards. Clear this field to remove the address, or use Image or icon above to attach a new image. Only relative paths and http/https addresses are accepted.',
      validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'tone', title: 'Accent color', type: 'string',
      options: {list: [
        {title: 'Blue', value: 'blue'}, {title: 'Gold', value: 'gold'},
        {title: 'Orange', value: 'orange'}, {title: 'Navy', value: 'navy'},
      ]},
    }),
    defineField({name: 'body', title: 'Description', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({
      name: 'action', title: 'Button', type: 'object', options: {collapsible: true, collapsed: true},
      fields: [
        defineField({name: 'label', title: 'Button text', type: 'string'}),
        defineField({name: 'url', title: 'Button address', type: 'url',
          validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https', 'mailto']}),
        }),
      ],
    }),
    defineField({name: 'callout', title: 'Callout text', type: 'array', of: [defineArrayMember({type: 'block'})]}),
  ],
  preview: {
    select: {title: 'title', subtitle: 'subtitle', media: 'image'},
  },
})
