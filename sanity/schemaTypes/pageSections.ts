import {defineArrayMember, defineField, defineType} from 'sanity'
import {aboutSections} from '@/lib/page-layout'

export const aboutSection = defineType({
  name: 'aboutSection',
  title: 'Existing About section',
  type: 'object',
  fields: [
    defineField({
      name: 'section',
      title: 'Section',
      type: 'string',
      options: {list: [...aboutSections]},
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {section: 'section'},
    prepare: ({section}) => ({title: aboutSections.find(({value}) => value === section)?.title ?? 'Choose a section'}),
  },
})

export const pageTextSection = defineType({
  name: 'pageTextSection',
  title: 'Text section',
  type: 'object',
  fields: [
    defineField({name: 'heading', title: 'Heading', type: 'string'}),
    defineField({
      name: 'body',
      title: 'Text',
      type: 'array',
      description:
        'Write text for this About section. Drag the section in Page sections to move it.',
      of: [defineArrayMember({type: 'block'})],
    }),
  ],
  preview: {
    select: {title: 'heading', body: 'body.0.children.0.text'},
    prepare: ({title, body}) => ({title: title || body || 'Text section'}),
  },
})
