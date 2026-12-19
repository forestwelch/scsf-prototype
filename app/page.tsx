import OrderedPageSections from '@/components/OrderedPageSections';
import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import Image from 'next/image';
import {quickLinkIcons} from '@/lib/home-page-defaults';
import {fieldMarker} from '@/sanity/lib/field-marker';
import Link from 'next/link';
import {urlFor} from '@/sanity/lib/image';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import AnnouncementCard from '@/components/AnnouncementCard';
import EventCard from '@/components/EventCard';
import HeroCarousel from '@/components/HeroCarousel';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';
import { getLatestAnnouncements, getFeaturedEvents, getHeroSlides, getSitePage } from '@/lib/sanity.queries';

export const generateMetadata = siteMetadata('/', {
  title: 'Skating Club of San Francisco',
  description: 'Supporting figure skaters of all levels in San Francisco. Join our community of skaters, coaches, and families.',
});

export default async function Home() {
  const [announcements, events, slides, page, newsPage, eventsPage, preview] = await Promise.all([
    getLatestAnnouncements(),
    getFeaturedEvents(),
    getHeroSlides(),
    getSitePage('/'),
    getSitePage('/announcements'),
    getSitePage('/events'),
    isVisualPreview(),
  ]);

  const spotlightSlides = slides.map(({backgroundImage, ...slide}) => {
    if (!backgroundImage?.asset) return slide;
    const image = urlFor(backgroundImage);
    return {
      ...slide,
      imageUrl: image.width(1920).height(1000).url(),
      mobileImageUrl: image.width(900).height(1200).url(),
    };
  });
  const newsCopy = getPageEditorialCopy('/announcements', newsPage?.editorialCopy);
  const eventCopy = getPageEditorialCopy('/events', eventsPage?.editorialCopy);
  const quickLinks = page?.homeQuickLinks ?? [];
  const pageField = fieldMarker(preview, 'sitePage', page?._id);
  const quickLinkField = pageField?.scope('homeQuickLinks');

  if (page?.useCustomContent && page.content?.length) return <CustomPageBody page={page} />;

  return (
    <div className="flex flex-col">
      <HeroCarousel slides={spotlightSlides} page={page} preview={preview} />

      <FeaturedPageImage route="/" />
      <SitePageContent route="/" />

      <OrderedPageSections order={page?.homeSectionOrder} sections={{
        "news": (<section className="py-16 md:py-24 bg-brand-off-white">
          <Container>
            <div className="flex items-center justify-between mb-8">
              <h2 data-sanity={pageField?.('homeNewsHeading')}
                className="text-3xl md:text-4xl font-bold text-brand-charcoal">
                {page?.homeNewsHeading}
              </h2>
              <Link
                href={page?.homeNewsLinkUrl}
                data-sanity={pageField?.('homeNewsLinkLabel')}
                className="text-brand-royal-blue hover:underline font-medium"
              >
                {page?.homeNewsLinkLabel}
              </Link>
            </div>
            {announcements.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {announcements.map((announcement) => (
                  <AnnouncementCard key={announcement._id} announcement={announcement} linkText={newsCopy.readMore} />
                ))}
              </div>
            ) : (
              <p data-sanity={pageField?.('homeNewsEmptyText')}
                className="text-gray-600 text-center py-12">
                {page?.homeNewsEmptyText}
              </p>
            )}
          </Container>
        </section>),
        "events": (events.length > 0 && (
          <section className="py-16 md:py-24 bg-white">
            <Container>
              <h2 data-sanity={pageField?.('homeEventsHeading')}
                className="text-3xl md:text-4xl font-bold text-brand-charcoal mb-8">
                {page?.homeEventsHeading}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {events.slice(0, 2).map((event) => (
                  <EventCard key={event._id} event={event} copy={eventCopy} />
                ))}
              </div>
            </Container>
          </section>
        )),
        "quickLinks": (<section className="py-16 md:py-24 bg-brand-sky-blue/10">
          <Container>
            <h2 data-sanity={pageField?.('homeQuickLinksHeading')}
              className="text-3xl md:text-4xl font-bold text-brand-charcoal mb-8 text-center">
              {page?.homeQuickLinksHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickLinks.map((link) => {
                const stock = Object.hasOwn(quickLinkIcons, link._key) ? quickLinkIcons[link._key] : undefined;
                const src = link.image?.asset ? urlFor(link.image).width(128).height(128).fit('max').url() : stock?.url;
                return (
                  <Link key={link._key} href={link.href}
                    className="group rounded-lg bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md">
                    {src && <div aria-hidden="true" className={`mx-auto mb-4 flex size-16 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${stock?.blue ? 'bg-brand-sky-blue' : 'bg-brand-golden-yellow'}`}>
                      <Image src={src} alt="" width={32} height={32} className="object-contain"
                        data-sanity={quickLinkField?.([{_key: link._key}, link.image?.asset ? 'image' : 'label'])} />
                    </div>}
                    <h3 data-sanity={quickLinkField?.([{_key: link._key}, 'label'])}
                      className="mb-2 font-semibold text-brand-charcoal">{link.label}</h3>
                    <p data-sanity={quickLinkField?.([{_key: link._key}, 'description'])}
                      className="text-sm text-gray-600">{link.description}</p>
                  </Link>
                );
              })}
            </div>
          </Container>
        </section>),
       }} />
    </div>
  );
}
