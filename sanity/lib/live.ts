import {defineLive} from 'next-sanity/live'
import {client} from './client'
import {previewReadToken} from './preview-token'

export const {sanityFetch, SanityLive} = defineLive({
  client,
  serverToken: previewReadToken || false,
  browserToken: false,
  fetchOptions: {revalidate: 60},
})
