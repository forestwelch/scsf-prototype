'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {stegaClean} from 'next-sanity';

type Announcement = {
  _id: string;
  title: string;
  slug: { current: string };
  publishedAt?: string;
  excerpt?: string;
};

export function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getYear(dateStr: string | undefined, undatedLabel: string) {
  if (!dateStr) return undatedLabel;
  return String(new Date(dateStr).getUTCFullYear());
}

function groupByYear(items: Announcement[], undatedLabel: string) {
  const map = new Map<string, Announcement[]>();
  for (const a of items) {
    const yr = getYear(a.publishedAt, undatedLabel);
    if (!map.has(yr)) map.set(yr, []);
    map.get(yr)!.push(a);
  }
  // years descending
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

function PostRow({ a }: { a: Announcement }) {
  return (
    <Link
      href={`/announcements/${a.slug.current}`}
      className="flex flex-col items-start gap-1 px-6 py-4 hover:bg-brand-off-white transition-colors group sm:flex-row sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="w-full min-w-0 flex-1 sm:w-auto sm:pr-4">
        <h3 className="font-semibold text-brand-charcoal group-hover:text-brand-royal-blue">
          {a.title}
        </h3>
        {a.excerpt && (
          <p className="text-sm text-gray-500 truncate mt-0.5">{a.excerpt}</p>
        )}
      </div>
      <span className="text-sm text-gray-600 whitespace-nowrap shrink-0">
        {formatDate(a.publishedAt)}
      </span>
    </Link>
  );
}

export default function AnnouncementsList({ announcements, copy }: { announcements: Announcement[]; copy: Record<string, string> }) {
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  function clearSearch() {
    setQuery('');
    searchInputRef.current?.focus();
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? announcements.filter(
        (a) =>
          stegaClean(a.title).toLowerCase().includes(q) ||
          stegaClean(a.excerpt || '').toLowerCase().includes(q)
      )
    : announcements;

  const grouped = groupByYear(filtered, copy.undatedNews);

  return (
    <>
      {/* Search bar */}
      <div className="mb-8">
        <div className="relative max-w-md">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={copy.searchPlaceholder}
            placeholder={copy.searchPlaceholder}
            className="w-full pl-9 pr-12 py-2.5 border border-gray-300 rounded-lg text-sm placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent bg-white"
          />
          {query && (
            <button
              onClick={clearSearch}
              type="button"
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-gray-600 hover:text-brand-charcoal focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal-blue focus-visible:ring-offset-1"
              aria-label={copy.clearSearch}
            >
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>
        {q && (
          <p className="text-sm text-gray-600 mt-2" role="status" aria-live="polite" aria-atomic="true">
            {filtered.length === 0
              ? copy.noSearchResults
              : ((filtered.length === 1 ? copy.searchResultOne : copy.searchResultMany)
                .replace('{count}', String(filtered.length)).replace('{query}', query))}
          </p>
        )}
      </div>

      {announcements.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center">
          <p className="text-gray-600 text-lg mb-2">{copy.noAnnouncements}</p>
          <p className="text-gray-500 text-sm">{copy.checkBack}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center">
          <p className="text-gray-500">{copy.noMatches.replace('{query}', query)}</p>
          <button onClick={clearSearch} className="mt-3 text-sm text-brand-royal-blue hover:underline">
            {copy.clearSearch}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([year, posts]) => (
            <div key={year}>
              <h2 className="text-lg font-bold text-brand-charcoal mb-3">{year}</h2>
              <div className="bg-white rounded-lg shadow-sm divide-y divide-gray-100">
                {posts.map((a) => <PostRow key={a._id} a={a} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
