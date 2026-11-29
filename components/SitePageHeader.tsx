import FeaturedPageImage from './FeaturedPageImage'
import Container from '@/components/Container'
import {getSitePage} from '@/lib/sanity.queries'

export default async function SitePageHeader({
  route,
  children,
}: {
  route: string
  children?: React.ReactNode
}) {
  const page = await getSitePage(route)
  return (
    <>
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{page?.title}</h1>
          {(page?.description) && (
            <p className="text-xl text-white/80 max-w-2xl">{page?.description}</p>
          )}
          {children}
        </Container>
      </div>
      <FeaturedPageImage route={route} />
    </>
  )
}
