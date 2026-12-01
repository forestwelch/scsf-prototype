import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import { getAllAnnouncements, getSitePage } from '@/lib/sanity.queries';
import AnnouncementsList from './AnnouncementsList';
import SitePageHeader from '@/components/SitePageHeader';
import SitePageContent from '@/components/SitePageContent';

export const metadata = {
  title: 'Announcements | Skating Club of San Francisco',
  description: 'Stay up to date with the latest news and announcements from the Skating Club of San Francisco.',
};

export default async function AnnouncementsPage() {
  const [announcements, pageCopy] = await Promise.all([getAllAnnouncements(), getSitePage('/announcements')]);
  const newsletterUrl = pageCopy?.announcementsNewsletterUrl;
  const showNewsletter = pageCopy?.announcementsShowNewsletterSignup;
  const showInstagram = pageCopy?.announcementsShowInstagram;
  const instagramUrl = pageCopy?.announcementsInstagramUrl;

  const copy = getPageEditorialCopy('/announcements', pageCopy?.editorialCopy);

  return (
    <div className="min-h-screen bg-brand-off-white">
      <SitePageHeader route="/announcements">
          {announcements.length > 0 && (
            <p className="text-white/60 text-sm mt-3">{announcements.length} {copy.postCountLabel}</p>
          )}
      </SitePageHeader>

      <Container className="py-12 md:py-16">
        <AnnouncementsList announcements={announcements} copy={copy} />
        {(showNewsletter && newsletterUrl || showInstagram && instagramUrl) && (
          <section className="mt-12 grid gap-6 md:grid-cols-2" aria-label={copy.newsSignupLabel}>
            {showNewsletter && newsletterUrl && (
              <div className="bg-white rounded-lg shadow-sm p-6">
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
            {showInstagram && instagramUrl && (
              <div className="bg-white rounded-lg shadow-sm p-6 flex flex-col justify-center">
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
