import Link from 'next/link';
import EventCard from '@/components/EventCard';
import type { Event } from '@/lib/sanity.queries';

const eventTypeValues = ['gala', 'competition', 'testSession', 'other'] as const;

export type EventTypeFilter = (typeof eventTypeValues)[number];

export function isEventTypeFilter(value: string): value is EventTypeFilter {
  return (eventTypeValues as readonly string[]).includes(value);
}

const eventTypeLabels: Record<EventTypeFilter, string> = {
  gala: 'galaLabel',
  competition: 'competitionLabel',
  testSession: 'testSessionLabel',
  other: 'otherLabel',
};

// Test sessions lead because the Programs page sends visitors here for them.
const eventTypeOrder: EventTypeFilter[] = ['testSession', 'competition', 'gala', 'other'];

interface EventsAgendaProps {
  events: Event[];
  copy: Record<string, string>;
  activeType?: EventTypeFilter;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function filterHref(type?: EventTypeFilter) {
  return type ? `/events?type=${type}` : '/events';
}

export default function EventsAgenda({ events, copy, activeType }: EventsAgendaProps) {
  const now = new Date().toISOString();
  const matching = activeType ? events.filter((event) => event.eventType === activeType) : events;
  const upcoming = matching.filter((event) => event.startDate >= now);
  const past = matching
    .filter((event) => event.startDate < now)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  // Offer only the types the club actually publishes, plus the active one so a
  // shared link always shows which view is open.
  const filterTypes = eventTypeOrder.filter((type) =>
    type === activeType || events.some((event) => event.eventType === type),
  );

  return (
    <>
      {(activeType || filterTypes.length > 1) && (
        <nav aria-label="Filter events by type" className="mb-10">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href={filterHref()}
                aria-current={activeType ? undefined : 'true'}
                className={`inline-flex min-h-11 items-center rounded-md border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-royal-blue ${
                  activeType
                    ? 'border-gray-300 bg-white text-brand-royal-blue hover:border-brand-royal-blue hover:bg-brand-sky-blue/10'
                    : 'border-brand-royal-blue bg-brand-royal-blue text-white'
                }`}
              >
                {copy.returnLink}
              </Link>
            </li>
            {filterTypes.map((type) => (
              <li key={type}>
                <Link
                  href={filterHref(type)}
                  aria-current={activeType === type ? 'true' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-md border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-royal-blue ${
                    activeType === type
                      ? 'border-brand-royal-blue bg-brand-royal-blue text-white'
                      : 'border-gray-300 bg-white text-brand-royal-blue hover:border-brand-royal-blue hover:bg-brand-sky-blue/10'
                  }`}
                >
                  {copy[eventTypeLabels[type]]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <section className="mb-16" aria-labelledby="upcoming-events">
        <h2 id="upcoming-events" className="text-3xl font-bold text-brand-charcoal mb-8">
          {copy.upcomingEvents}
        </h2>
        {upcoming.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {upcoming.map((event) => (
              <EventCard key={event._id} event={event} copy={copy} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-brand-sky-blue/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-brand-sky-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-gray-600 text-lg">{copy.noUpcomingEventsScheduled}</p>
            <p className="text-gray-500 mt-2">{copy.checkBackSoonEventsAre}</p>
            {(activeType || past.length > 0) && (
              <p className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                {activeType && (
                  <Link
                    href={filterHref()}
                    className="font-semibold text-brand-royal-blue underline underline-offset-4 hover:text-brand-bridge-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-royal-blue"
                  >
                    {copy.returnLink}
                  </Link>
                )}
                {past.length > 0 && (
                  <Link
                    href="#past-events"
                    className="font-semibold text-brand-royal-blue underline underline-offset-4 hover:text-brand-bridge-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-royal-blue"
                  >
                    {copy.pastEvents}
                  </Link>
                )}
              </p>
            )}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section id="past-events" aria-labelledby="past-events-heading" className="scroll-mt-24">
          <h2 id="past-events-heading" className="text-3xl font-bold text-brand-charcoal mb-8">
            {copy.pastEvents}
          </h2>
          <ul className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {past.map((event) => (
              <li key={event._id}>
                <Link
                  href={`/events/${event.slug.current}`}
                  className="group flex h-full flex-col rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition hover:border-brand-royal-blue hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-royal-blue"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-block bg-gray-100 text-gray-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
                      {copy[eventTypeLabels[event.eventType]] ?? event.eventType}
                    </span>
                    <span className="text-sm text-gray-700">
                      <time dateTime={event.startDate}>{formatDate(event.startDate)}</time>
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-brand-charcoal mb-2 underline-offset-4 group-hover:underline">
                    {event.title}
                  </h3>
                  {event.location && (
                    <p className="text-sm text-gray-700 flex items-start gap-1.5">
                      <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{event.location}</span>
                    </p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-royal-blue">
                    {copy.cardMore}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
