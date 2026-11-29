import FeaturedPageImage from '@/components/FeaturedPageImage';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getSitePage } from '@/lib/sanity.queries';
import SitePageContent from '@/components/SitePageContent';

export const metadata = {
  title: 'The Inside Edge Quarterly Newsletter | Skating Club of San Francisco',
  description: 'Subscribe to The Inside Edge and browse archived editions of the SCSF quarterly newsletter.',
};

export default async function NewsletterArchivePage() {
  const pageCopy = await getSitePage('/the-inside-edge-newsletter-archive');

  const newsletterSignupUrl = pageCopy?.newsletterSignupUrl;
  const archiveUrl = pageCopy?.newsletterArchiveUrl;
  const currentIssueUrl = pageCopy?.newsletterCurrentIssueUrl;
  const currentIssueLabel = pageCopy?.newsletterCurrentIssueLabel;
  const copy = getPageEditorialCopy('/the-inside-edge-newsletter-archive', pageCopy?.editorialCopy);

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
      <FeaturedPageImage route="/the-inside-edge-newsletter-archive" />

      <Container className="py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left: Zeffy signup */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <h2 className="text-lg font-bold text-brand-charcoal mb-3">{copy.subscribe}</h2>
              <iframe
                title={copy.formLabel}
                src={newsletterSignupUrl}
                style={{ width: '100%', height: '340px', border: 0 }}
                // @ts-expect-error — allowTransparency valid attr not in React types
                allowTransparency="true"
              />
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4">
              <h2 className="text-lg font-bold text-brand-charcoal mb-3">{copy.archive}</h2>
              <p className="text-sm text-gray-600 mb-4">{copy.browseAllPastEditionsOf} </p>
              <a
                href={archiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-brand-royal-blue text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-brand-sky-blue transition-colors"
              >{copy.theInsideEdgeEditions} </a>
            </div>
          </div>

          {/* Right: Current issue */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h2 className="text-lg font-bold text-brand-charcoal mb-3">{currentIssueLabel}</h2>
              <iframe
                src={currentIssueUrl}
                title={currentIssueLabel}
                style={{ width: '100%', height: '700px', border: 0 }}
              />
            </div>
          </div>

        </div>
      </Container>
      <SitePageContent route="/the-inside-edge-newsletter-archive" />
    </div>
  );
}
