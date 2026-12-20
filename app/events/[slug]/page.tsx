import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {getPageEditorialCopy} from '@/lib/page-editorial-copy';
import { notFound } from 'next/navigation';
import Container from '@/components/Container';
import PortableText from '@/components/PortableText';
import { getEventBySlug, getAllEvents, getSitePage, getSiteSettings } from '@/lib/sanity.queries';
import Link from 'next/link';

export async function generateStaticParams() {
  const events = await getAllEvents('published');
  return events.map((e) => ({ slug: e.slug.current }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [event, settings] = await Promise.all([getEventBySlug(slug, 'published'), getSiteSettings('published')]);
  if (!event) return {};
  return {
    title: [event.title, settings.siteTitle].filter(Boolean).join(' | '),
    description: `${event.title} — ${new Date(event.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
  };
}

const eventTypeFields: Record<string, string> = {
  gala: 'galaLabel', competition: 'competitionLabel', testSession: 'testSessionLabel', other: 'otherLabel',
};

const eventTypeColors: Record<string, string> = {
  gala: 'bg-brand-golden-yellow text-brand-charcoal',
  competition: 'bg-brand-bridge-orange text-white',
  testSession: 'bg-brand-sky-blue text-white',
  other: 'bg-brand-royal-blue text-white',
};

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [event, page] = await Promise.all([getEventBySlug(slug), getSitePage('/events')]);
  const copy = getPageEditorialCopy('/events', page?.editorialCopy);

  if (!event) notFound();

  const field = fieldMarker(await isVisualPreview(), 'event', event._id);
  const startDate = new Date(event.startDate);
  const endDate = event.endDate ? new Date(event.endDate) : null;
  const isPast = startDate < new Date();

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-brand-off-white">
      {/* Header */}
      <div className="bg-brand-royal-blue text-white py-16">
        <Container>
          <Link
            href={copy.returnUrl}
            className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-6 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {copy.returnLink}
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide ${eventTypeColors[event.eventType] ?? 'bg-white/20 text-white'}`}>
              {copy[eventTypeFields[event.eventType]] ?? event.eventType}
            </span>
            {isPast && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide bg-white/10 text-white/70">
                {copy.pastEvent}
              </span>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">{event.title}</h1>

          <div className="flex flex-wrap gap-6 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>
                <time data-sanity={field?.('startDate')}>{formatDate(startDate)}</time>
                {endDate && <> – <time data-sanity={field?.('endDate')}>{formatDate(endDate)}</time></>}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                <time data-sanity={field?.('startDate')}>{formatTime(startDate)}</time>
                {endDate && <> – <time data-sanity={field?.('endDate')}>{formatTime(endDate)}</time></>}
              </span>
            </div>
            {event.location && (
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{event.location}</span>
              </div>
            )}
          </div>
        </Container>
      </div>

      <Container className="py-12 md:py-16">
        <div className="max-w-3xl">
          {/* Ticket / Registration CTA */}
          {event.ticketLink && !isPast && (
            <div className="mb-10 bg-brand-golden-yellow/10 border border-brand-golden-yellow/30 rounded-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-brand-charcoal">{copy.ticketHeading}</p>
                <p className="text-sm text-gray-600">{copy.ticketMessage}</p>
              </div>
              <a
                data-sanity={field?.('ticketLink')}
                href={event.ticketLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-brand-golden-yellow text-brand-charcoal px-6 py-3 rounded-md font-semibold hover:bg-yellow-500 transition-colors whitespace-nowrap"
              >
                {copy.ticketButton}
              </a>
            </div>
          )}

          {/* Description */}
          {event.description && event.description.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-8 prose prose-lg max-w-none">
              <PortableText value={event.description} source={{id: event._id, type: "event", path: "description"}} />
            </div>
          )}

          {!event.description && (
            <div className="bg-white rounded-lg shadow-sm p-8 text-gray-500 text-center">
              {copy.detailsPlaceholder}
            </div>
          )}

          <div className="mt-8">
            <Link
              href={copy.returnUrl}
              className="text-brand-bridge-orange hover:underline font-medium flex items-center gap-2"
            >
              {copy.returnFooter}
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
