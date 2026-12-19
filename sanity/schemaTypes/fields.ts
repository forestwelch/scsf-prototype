import {defineField} from 'sanity'
import type {FieldDefinition, FieldDefinitionBase, IntrinsicDefinitions} from '@sanity/types'
import {WebsiteDocumentInput} from '../components/WebsiteDocumentInput'
import {websitePhoto} from './websitePhoto'

type Primitive = 'string' | 'text' | 'number' | 'boolean' | 'url' | 'datetime' | 'image'
type Options<Type extends Primitive> = Partial<Omit<IntrinsicDefinitions[Type], 'type' | 'name' | 'title'>> & FieldDefinitionBase

function primitive<Type extends Primitive>(
  type: Type,
  define: (field: Options<Type> & {type: Type; name: string; title: string}) => FieldDefinition<Type>,
) {
  return (name: string, title: string, options: Options<Type> = {}) => define({type, name, title, ...options})
}

export const field = {
  string: primitive('string', (schema) => defineField(schema)),
  text: primitive('text', (schema) => defineField(schema)),
  number: primitive('number', (schema) => defineField(schema)),
  boolean: primitive('boolean', (schema) => defineField(schema)),
  url: primitive('url', (schema) => defineField(schema)),
  datetime: primitive('datetime', (schema) => defineField(schema)),
  image: primitive('image', (schema) => defineField(schema)),
}

export const required = <Rule extends {required(): Rule}>(rule: Rule) => rule.required()
export const websiteDocument = {type: 'document', components: {input: WebsiteDocumentInput}} as const
export const displayOrder = {name: 'orderAsc', title: 'Display Order', by: [{field: 'order', direction: 'asc' as const}]}

export const richContent = [
  {type: 'block' as const},
  {...websitePhoto, name: 'image'},
  {type: 'file' as const, options: {accept: 'application/pdf'}, fields: [field.string('caption', 'Caption', {
    description: 'Shown above the PDF viewer.',
  })]},
  {type: 'embed' as const},
]

export function generatedSlug(source: string, validation?: typeof required) {
  return defineField({name: 'slug', title: 'Slug', type: 'slug', options: {source, maxLength: 96}, validation})
}
