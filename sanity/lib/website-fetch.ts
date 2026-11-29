import 'server-only'
import {draftMode} from 'next/headers'
import {cache} from 'react'
import {sanityFetch} from './live'
import {previewReadToken} from './preview-token'

export const isVisualPreview = cache(async () =>
  Boolean(previewReadToken) && (await draftMode()).isEnabled,
)

export async function websiteFetch<T>(
  query: string,
  params?: Record<string, unknown>,
  mode: 'page' | 'published' = 'page',
): Promise<T> {
  const preview = mode === 'page' && await isVisualPreview()
  const {data} = await sanityFetch({
    query,
    params,
    ...(preview ? {} : {perspective: 'published', stega: false}),
  })
  return data
}
