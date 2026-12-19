import {hostedNewsletterUrl} from '@/lib/newsletter-issue';
import {stegaClean} from 'next-sanity';
import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getSitePage } from '@/lib/sanity.queries';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';

export const generateMetadata = siteMetadata('/the-inside-edge-newsletter-archive', {
  title: 'The Inside Edge Quarterly Newsletter | Skating Club of San Francisco',
  description: 'Subscribe to The Inside Edge and browse archived editions of the SCSF quarterly newsletter.',
});

export default async function NewsletterArchivePage() {
  const pageCopy = await getSitePage('/the-inside-edge-newsletter-archive');

  const newsletterSignupUrl = pageCopy?.newsletterSignupUrl;
  const archiveUrl = pageCopy?.newsletterArchiveUrl;
  const currentIssueUrl = pageCopy?.newsletterCurrentIssueUrl;
  const currentIssueLabel = pageCopy?.newsletterCurrentIssueLabel;
  const hostedIssue = hostedNewsletterUrl(stegaClean(currentIssueUrl));
  const issueLink = hostedIssue ? '/api/newsletter-issue' : currentIssueUrl;
  const issueDisplay = stegaClean(pageCopy?.newsletterIssueDisplay);
  const embedIssue = issueDisplay === 'embed' || (!issueDisplay && Boolean(hostedIssue));
  const copy = getPageEditorialCopy('/the-inside-edge-newsletter-archive', pageCopy?.editorialCopy);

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
      <FeaturedPageImage route="/the-inside-edge-newsletter-archive" />

      <Container className="py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left: Zeffy signup */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <h2 className="text-lg font-bold text-brand-charcoal mb-3">{copy.subscribe}</h2>
              {newsletterSignupUrl && (
                <iframe title={copy.formLabel} src={newsletterSignupUrl} className="h-[340px] w-full border-0" />
              )}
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

          {issueLink && (
            <div className="min-w-0 lg:col-span-2">
              <div className="rounded-lg bg-white p-4 shadow-sm">
                <h2 className="mb-3 text-lg font-bold text-brand-charcoal">{currentIssueLabel || 'Current issue'}</h2>
                <a
                  href={issueLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-md bg-brand-royal-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-charcoal"
                >
                  {pageCopy?.newsletterIssueLinkLabel || 'Open the current issue'}
                </a>
                {embedIssue && (
                  <iframe
                    src={issueLink}
                    title={currentIssueLabel || 'Current issue'}
                    sandbox="allow-popups"
                    className="mt-4 h-[700px] w-full border-0"
                  />
                )}
              </div>
            </div>
          )}

        </div>
      </Container>
      <SitePageContent route="/the-inside-edge-newsletter-archive" />
    </div>
  );
}
