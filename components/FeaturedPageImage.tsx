import {getSitePage} from '@/lib/sanity.queries'
import {fieldMarker} from '@/sanity/lib/field-marker'
import {isVisualPreview} from '@/sanity/lib/website-fetch'
import Container from './Container'
import PagePhoto from './PagePhoto'

export default async function FeaturedPageImage({route}: {route: string}) {
  const page = await getSitePage(route)
  if (!page?.featuredImage?.asset) return null
  const marker = fieldMarker(await isVisualPreview(), 'sitePage', page._id)?.('featuredImage')
  return (
    <Container className="pt-8">
      <PagePhoto image={page.featuredImage} marker={marker} />
    </Container>
  )
}
