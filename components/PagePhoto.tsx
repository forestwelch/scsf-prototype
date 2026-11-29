import Image from 'next/image'
import type {SanityImage} from '@/lib/sanity.queries'
import {urlFor} from '@/sanity/lib/image'

export default function PagePhoto({image, marker}: {image: SanityImage & {caption?: string}; marker?: string}) {
  if (!image.asset) return null
  const dimensions = /-(\d+)x(\d+)-[^-]+$/.exec(image.asset._ref)
  return (
    <figure>
      <Image data-sanity={marker} src={urlFor(image).width(1280).url()} alt={image.alt ?? ''}
        width={1280} height={dimensions ? Math.round(1280 * Number(dimensions[2]) / Number(dimensions[1])) : 720}
        sizes="(min-width: 1280px) 1200px, 100vw" className="h-auto w-full rounded-lg" />
      {image.caption && <figcaption className="mt-2 text-sm text-gray-600">{image.caption}</figcaption>}
    </figure>
  )
}
