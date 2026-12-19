import {field, required} from './fields'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {aboutSections} from '@/lib/page-layout'

export const aboutSection = defineType({
  name: 'aboutSection',
  title: 'Existing About section',
  type: 'object',
  fields: [
    field.string('section', 'Section', {options: {list: [...aboutSections]}, validation: required}),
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
    field.string('heading', 'Heading'),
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
