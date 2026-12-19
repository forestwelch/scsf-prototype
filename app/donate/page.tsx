import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getSitePage } from '@/lib/sanity.queries';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';

export const generateMetadata = siteMetadata('/donate', {
  title: 'Donate | Skating Club of San Francisco',
  description: 'Support SCSF skaters with a donation. Every dollar helps our athletes compete, train, and grow.',
});

export default async function DonatePage() {
  const pageCopy = await getSitePage('/donate');
  const field = fieldMarker(await isVisualPreview(), 'sitePage', pageCopy?._id);
  const donateUrl = pageCopy?.donateFormUrl;
  const copy = getPageEditorialCopy('/donate', pageCopy?.editorialCopy);

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{pageCopy?.title}</h1>
          <p className="text-xl text-white/80 max-w-2xl">
            {pageCopy?.description}
          </p>
        </Container>
      </div>
      <FeaturedPageImage route="/donate" />

      <Container className="py-10">
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900 max-w-3xl">
          <strong>{copy.noteAboutZeffySTip}</strong> {copy.formHelp}
        </div>

        <div data-sanity={field?.('donateFormUrl')} className="rounded-lg overflow-hidden shadow-sm" style={{ height: '700px' }}>
          <iframe
            title={copy.formLabel}
            src={donateUrl}
            style={{ position: 'relative', border: 0, width: '100%', height: '100%' }}
            allowPaymentRequest
            // @ts-expect-error — allowTransparency is a valid iframe attr not in React types
            allowTransparency="true"
          />
        </div>
      </Container>
      <SitePageContent route="/donate" />
    </div>
  );
}
