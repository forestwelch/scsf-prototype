import {siteMetadata} from '@/lib/site-metadata';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import EventsAgenda, {isEventTypeFilter} from './EventsAgenda';
import { getAllEvents, getSitePage } from '@/lib/sanity.queries';
import SitePageHeader from '@/components/SitePageHeader';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';

export const generateMetadata = siteMetadata('/events', {
  title: 'Events | Skating Club of San Francisco',
  description: 'Upcoming events, galas, competitions, and test sessions hosted by the Skating Club of San Francisco.',
});

interface EventsPageProps {
  searchParams: Promise<{type?: string | string[]}>;
}

export default async function EventsPage({searchParams}: EventsPageProps) {
  const [{type: requestedType}, allEvents, pageCopy] = await Promise.all([
    searchParams,
    getAllEvents(),
    getSitePage('/events'),
  ]);

  const activeType = typeof requestedType === 'string' && isEventTypeFilter(requestedType)
    ? requestedType
    : undefined;
  const copy = getPageEditorialCopy('/events', pageCopy?.editorialCopy);

  if (pageCopy?.useCustomContent && pageCopy.content?.length) return <CustomPageBody page={pageCopy} />;

  return (
    <div className="min-h-screen bg-brand-off-white">
      {/* Page Header */}
      <SitePageHeader route="/events" />

      <Container className="py-12 md:py-16">
        <EventsAgenda events={allEvents} copy={copy} activeType={activeType} />
      </Container>
      <SitePageContent route="/events" />
    </div>
  );
}
