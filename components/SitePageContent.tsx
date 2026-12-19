import {stegaClean} from 'next-sanity'
import FeaturedPageImage from './FeaturedPageImage'
import Container from '@/components/Container'
import PortableText from '@/components/PortableText'
import {getSitePage, type SitePage} from '@/lib/sanity.queries'

/** Optional editor-added content appended to a built-in page's functional sections. */
export default async function SitePageContent({route}: {route: string}) {
  const page = await getSitePage(route)
  if (!page?.content?.length) return null
  return (
    <Container className="py-10 md:py-14">
      <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
        <PortableText value={page.content} source={{id: page._id, type: "sitePage", path: "content"}} />
      </div>
    </Container>
  )
}

export function CustomPageBody({page}: {page: SitePage}) {
  const route = stegaClean(page.route)
  return (
    <div className="min-h-screen bg-brand-off-white">
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <h1 className="text-4xl md:text-5xl font-bold">{page.title}</h1>
          {page.description && <p className="mt-4 max-w-2xl text-xl text-white/80">{page.description}</p>}
        </Container>
      </div>
      <FeaturedPageImage route={route} />
      <SitePageContent route={route} />
    </div>
  )
}
