import type {ClientConfig} from 'next-sanity'
import {editorialFieldName, editorialFields} from '@/lib/page-editorial-copy'

const urlFields = new Set(Object.entries(editorialFields).flatMap(([route, fields]) =>
  Object.entries(fields).flatMap(([key, field]) =>
    field.kind === 'url' ? [editorialFieldName(route, key)] : [],
  ),
))

// These strings feed routing, dates, or other logic instead of being displayed as-is.
const structuralFields = new Set([
  'customPath', 'distinction', 'endDate', 'passedDate', 'publishedAt', 'startDate',
  'ticketLink', 'tone', 'venuePhone', 'phone', 'webmasterEmail',
])

export const editSourceFilter: NonNullable<Exclude<ClientConfig['stega'], boolean | undefined>['filter']> = (props) => {
  const field = props.sourcePath.at(-1)
  if (field === 'section' && props.sourcePath[0] === 'aboutSections') return false
  if (typeof field === 'string' && (
    urlFields.has(field) || structuralFields.has(field) || /(?:Url|Href|Email|Color|Phone|Address)$/.test(field)
  )) return false

  // A portable text block containing an old PDF shortcode is parsed as markup.
  // Its edit marker is attached to the rendered document instead.
  if (/\[pdf-embedder\s/i.test(props.value)) return false

  return props.filterDefault(props)
}
