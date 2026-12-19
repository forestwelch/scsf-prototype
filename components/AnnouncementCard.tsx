import {fieldMarker} from '@/sanity/lib/field-marker';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import Image from 'next/image';
import Link from 'next/link';
import { urlFor } from '@/sanity/lib/image';
import { Announcement } from '@/lib/sanity.queries';

interface AnnouncementCardProps {
  announcement: Announcement;
  linkText: string;
}

export default async function AnnouncementCard({ announcement, linkText }: AnnouncementCardProps) {
  const field = fieldMarker(await isVisualPreview(), 'announcement', announcement._id);
  const imageUrl = announcement.mainImage
    ? urlFor(announcement.mainImage).width(400).height(250).url()
    : null;

  const formattedDate = announcement.publishedAt
    ? new Date(announcement.publishedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <Link
      href={`/announcements/${announcement.slug.current}`}
      className="group block h-full"
    >
      <article className="border-t-2 border-brand-royal-blue/30 group-hover:border-brand-royal-blue transition-colors h-full flex flex-col">
        {imageUrl && (
          <div className="relative w-full h-48 shrink-0">
            <Image
              data-sanity={field?.('mainImage')}
              src={imageUrl}
              alt={announcement.mainImage?.alt || announcement.title}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div className="pt-4 pb-2 flex flex-col flex-1">
          {formattedDate && (
            <time data-sanity={field?.('publishedAt')} className="text-sm font-medium text-brand-royal-blue mb-2 block">{formattedDate}</time>
          )}
          <h3 className="text-2xl leading-tight font-semibold text-brand-charcoal mb-2 group-hover:text-brand-royal-blue transition-colors">
            {announcement.title}
          </h3>
          {announcement.excerpt && (
            <p className="text-gray-700 mb-4 line-clamp-3 flex-1">{announcement.excerpt}</p>
          )}
          <span className="text-brand-bridge-orange font-medium inline-flex items-center group-hover:underline mt-auto">
            {linkText}
            <svg
              className="w-4 h-4 ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </span>
        </div>
      </article>
    </Link>
  );
}
