import {createDataAttribute} from 'next-sanity'

export function fieldMarker(preview: boolean, type: string, id?: string) {
  return preview && id
    ? createDataAttribute({baseUrl: '/studio', id: id.replace(/^drafts\./, ''), type})
    : undefined
}
