import createImageUrlBuilder from '@sanity/image-url'
import { SanityImageSource } from "@sanity/image-url/lib/types/types";

import { dataset, projectId } from '../env'

// https://www.sanity.io/docs/image-url
const builder = createImageUrlBuilder({ projectId, dataset })

export const urlFor = (source: SanityImageSource) => {
  return builder.image(source)
}

// Sanity includes the crop rectangle in the generated URL. Its aspect ratio
// takes precedence over the dimensions of the original upload.
export function photoDimensions(src: string, width: number) {
  const url = new URL(src)
  const rect = url.searchParams.get('rect')?.split(',')
  const asset = /-(\d+)x(\d+)\.[^.]+$/.exec(url.pathname)
  const w = Number(rect?.[2] ?? asset?.[1])
  const h = Number(rect?.[3] ?? asset?.[2])
  const height = w > 0 && h > 0 ? Math.max(1, Math.round(width * h / w)) : Math.round(width * 9 / 16)
  return {width, height, style: {aspectRatio: `${width} / ${height}`}}
}
