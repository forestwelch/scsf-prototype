import {siteMetadata} from '@/lib/site-metadata';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllAnnouncements, getSitePage } from '@/lib/sanity.queries';
import AnnouncementsList from './AnnouncementsList';
import SitePageHeader from '@/components/SitePageHeader';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';

export const generateMetadata = siteMetadata('/announcements', {
  title: 'Announcements | Skating Club of San Francisco',
  description: 'Stay up to date with the latest news and announcements from the Skating Club of San Francisco.',
});

export default async function AnnouncementsPage() {
  const [announcements, pageCopy] = await Promise.all([getAllAnnouncements(), getSitePage('/announcements')]);
  const newsletterUrl = pageCopy?.announcementsShowNewsletterSignup === false ? undefined : pageCopy?.announcementsNewsletterUrl;
  const instagramUrl = pageCopy?.announcementsShowInstagram === false ? undefined : pageCopy?.announcementsInstagramUrl;

  const copy = getPageEditorialCopy('/announcements', pageCopy?.editorialCopy);

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      <SitePageHeader route="/announcements">
          {announcements.length > 0 && (
            <p className="text-white text-sm mt-3">{announcements.length} {copy.postCountLabel}</p>
          )}
      </SitePageHeader>

      <Container className="py-12 md:py-16">
        <AnnouncementsList announcements={announcements} copy={copy} />
        {(newsletterUrl || instagramUrl) && (
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2" aria-label={copy.newsSignupLabel}>
            {newsletterUrl && (
              <div className="min-w-0 bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-brand-charcoal mb-3">{copy.getClubUpdatesByEmail}</h2>
                <iframe
                  title={pageCopy?.announcementsNewsletterFrameTitle}
                  src={newsletterUrl}
                  className="w-full border-0"
                  height={pageCopy?.announcementsNewsletterFrameHeight}
                  loading="lazy"
                />
              </div>
            )}
            {instagramUrl && (
              <div className="min-w-0 bg-white rounded-lg shadow-sm p-6 flex flex-col justify-center">
                <h2 className="text-xl font-bold text-brand-charcoal mb-3">{pageCopy?.announcementsInstagramHeading}</h2>
                <p className="text-gray-600 mb-5">{pageCopy?.announcementsInstagramIntro}</p>
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-brand-bridge-orange font-semibold hover:underline">{copy.visitScsfOnInstagram}</a>
              </div>
            )}
          </section>
        )}
      </Container>
      <SitePageContent route="/announcements" />
    </div>
  );
}
