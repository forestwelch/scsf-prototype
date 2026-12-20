import OrderedPageSections from '@/components/OrderedPageSections';
import {siteMetadata} from '@/lib/site-metadata';
import FeaturedPageImage from '@/components/FeaturedPageImage';
import Image from 'next/image';
import {fieldMarker} from '@/sanity/lib/field-marker';
import Link from 'next/link';
import {urlFor} from '@/sanity/lib/image';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import Container from '@/components/Container';
import AnnouncementCard from '@/components/AnnouncementCard';
import EventCard from '@/components/EventCard';
import HomeShortcuts from '@/components/HomeShortcuts';
import HeroCarousel from '@/components/HeroCarousel';
import SitePageContent, {CustomPageBody} from '@/components/SitePageContent';
import { getLatestAnnouncements, getFeaturedEvents, getHeroSlides, getSitePage } from '@/lib/sanity.queries';

export const generateMetadata = siteMetadata('/');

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
      mobileImageUrl: image.width(1200).height(675).url(),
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

      <HomeShortcuts page={page} preview={preview} />
      <FeaturedPageImage route="/" />
      <SitePageContent route="/" />

      <OrderedPageSections order={page?.homeSectionOrder} sections={{
        "news": (<section className="py-10 md:py-14 bg-white">
          <Container>
            <div className="flex items-center justify-between gap-4 mb-5 md:mb-7">
              <h2 data-sanity={pageField?.('homeNewsHeading')}
                className="text-4xl md:text-5xl text-brand-charcoal">
                {page?.homeNewsHeading}
              </h2>
              <Link
                href={page?.homeNewsLinkUrl}
                data-sanity={pageField?.('homeNewsLinkLabel')}
                className="shrink-0 py-2 text-brand-bridge-orange hover:underline underline-offset-4 font-semibold"
              >
                {page?.homeNewsLinkLabel}
              </Link>
            </div>
            {announcements.length > 0 ? (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-8">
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
          <section className="py-10 md:py-14 border-t border-brand-royal-blue/15">
            <Container>
              <h2 data-sanity={pageField?.('homeEventsHeading')}
                className="text-4xl md:text-5xl text-brand-charcoal mb-8">
                {page?.homeEventsHeading}
              </h2>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap-8">
                {events.slice(0, 2).map((event) => (
                  <EventCard key={event._id} event={event} copy={eventCopy} />
                ))}
              </div>
            </Container>
          </section>
        )),
        "quickLinks": (quickLinks.length > 0 && <section className="bg-brand-off-white py-10 md:py-14">
          <Container className="grid gap-5 lg:grid-cols-3 lg:gap-8">
            <h2 data-sanity={pageField?.('homeQuickLinksHeading')}
              className="text-4xl md:text-5xl text-brand-charcoal lg:pt-5">
              {page?.homeQuickLinksHeading}
            </h2>
            <div className="grid gap-x-8 md:grid-cols-2 lg:col-span-2">
              {quickLinks.map((link) => {
                const src = link.image?.asset ? urlFor(link.image).width(128).height(128).fit('max').url() : link.imageUrl;
                return (
                  <Link key={link._key} href={link.href}
                    className="group flex items-center gap-4 border-t border-brand-royal-blue/25 py-5 text-brand-royal-blue hover:text-brand-bridge-orange">
                    {src && <div aria-hidden="true" className="shrink-0">
                      <Image src={src} alt="" unoptimized={!link.image?.asset} width={32} height={32} className="size-8 object-contain"
                        data-sanity={quickLinkField?.([{_key: link._key}, link.image?.asset ? 'image' : 'imageUrl'])} />
                    </div>}
                    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <h3 data-sanity={quickLinkField?.([{_key: link._key}, 'label'])}
                        className="text-lg font-semibold group-hover:underline underline-offset-4">{link.label}</h3>
                      <p data-sanity={quickLinkField?.([{_key: link._key}, 'description'])}
                        className="text-sm text-brand-charcoal">{link.description}</p>
                    </div>
                    <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 12h17m-7-7 7 7-7 7" />
                    </svg>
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
