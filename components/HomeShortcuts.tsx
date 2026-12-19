import Link from 'next/link'
import {stegaClean} from 'next-sanity'
import {homeShortcuts, type ShortcutName} from '@/lib/home-page-defaults'
import type {SitePage} from '@/lib/sanity.queries'
import {fieldMarker} from '@/sanity/lib/field-marker'
import Container from './Container'

const icons: Record<ShortcutName, string> = {
  membership: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM6 16c0-4 6-4 6 0M9 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4Zm6 2h4m-4 4h3',
  coaches: 'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM2 20v-1a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v1M16 4a4 4 0 0 1 0 7m2 3c3 1 4 3 4 6',
  events: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18m-14 5h2m3 0h2',
  history: 'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14',
}

export default function HomeShortcuts({page, preview}: {page: SitePage | null; preview: boolean}) {
  const links = homeShortcuts.filter(({name}) => !page?.homeShortcuts?.[name]?.hidden)
  if (!links.length) return null
  const marker = fieldMarker(preview, 'sitePage', page?._id)
  return (
    <div className="border-b border-brand-royal-blue/20 bg-white">
      <Container>
        <ul className="grid grid-cols-2 divide-brand-royal-blue/20 py-2 md:grid-flow-col md:auto-cols-fr md:grid-cols-none md:divide-x">
          {links.map(({name, label, href}) => {
            const saved = page?.homeShortcuts?.[name]
            return (
              <li key={name} className="min-w-0">
                <Link href={stegaClean(saved?.href ?? '').trim() || href}
                  data-sanity={marker?.(['homeShortcuts', name, 'label'])}
                  className="flex h-full min-h-14 items-center gap-2 px-1 py-3 text-sm font-semibold text-brand-royal-blue underline-offset-4 hover:bg-brand-off-white hover:underline md:justify-center md:gap-3 md:px-3 md:text-base lg:text-lg">
                  <svg aria-hidden="true" className="size-5 shrink-0 md:size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
                    <path d={icons[name]} />
                  </svg>
                  {stegaClean(saved?.label ?? '').trim() ? saved?.label : label}
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </div>
  )
}
