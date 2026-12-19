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
      <div className="skating-trace bg-brand-royal-blue text-white py-9 md:py-14">
        <Container>
          <h1 className="text-4xl md:text-6xl mb-4">{page?.title}</h1>
          {(page?.description) && (
            <p className="text-lg md:text-xl text-white/95 max-w-2xl leading-relaxed">{page?.description}</p>
          )}
          {children}
        </Container>
      </div>
      <FeaturedPageImage route={route} />
    </>
  )
}
