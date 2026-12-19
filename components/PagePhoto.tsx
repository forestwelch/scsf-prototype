import Image from 'next/image'
import type {SanityImage} from '@/lib/sanity.queries'
import {photoDimensions, urlFor} from '@/sanity/lib/image'

export default function PagePhoto({image, marker}: {image: SanityImage & {caption?: string}; marker?: string}) {
  if (!image.asset) return null
  const src = urlFor(image).width(1280).url()
  return (
    <figure>
      <Image data-sanity={marker} src={src} alt={image.alt ?? ''}
        {...photoDimensions(src, 1280)}
        sizes="(min-width: 1280px) 1200px, 100vw" className="h-auto w-full rounded-lg object-contain" />
      {image.caption && <figcaption className="mt-2 text-sm text-gray-600">{image.caption}</figcaption>}
    </figure>
  )
}
