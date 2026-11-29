import {redirect} from 'next/navigation'
import {client} from '@/sanity/lib/client'
import {builtInPages} from '@/lib/website-pages'

export default async function EditPageShortcut({searchParams}: {searchParams: Promise<{path?: string}>}) {
  const {path: rawPath = '/'} = await searchParams
  const path = `/${rawPath.split('/').filter(Boolean).join('/')}`
  const route = path === '/' ? '/' : path.replace(/\/$/, '')

  if (route.length > 180 || route.includes('..')) redirect('/studio/structure/pages')

  const builtInId = builtInPages.find((page) => page.route === (route === '/home' ? '/' : route))?.id
  if (builtInId) {
    const exists = await client.fetch<boolean>(`defined(*[_type == "sitePage" && _id == $id][0]._id)`, {id: builtInId})
    if (!exists) redirect(`/studio/structure/pages;built-in-pages;${builtInId}`)
    redirect(`/studio/intent/edit/id=${builtInId};type=sitePage`)
  }

  const slug = route.split('/').filter(Boolean).at(-1)
  if (slug && route.startsWith('/events/')) {
    const event = await client.fetch<{_id: string} | null>(`*[_type == "event" && slug.current == $slug][0]{_id}`, {slug})
    if (event?._id) redirect(`/studio/intent/edit/id=${event._id};type=event`)
  }
  if (slug && route.startsWith('/announcements/')) {
    const announcement = await client.fetch<{_id: string} | null>(`*[_type == "announcement" && slug.current == $slug][0]{_id}`, {slug})
    if (announcement?._id) redirect(`/studio/intent/edit/id=${announcement._id};type=announcement`)
  }
  if (slug) {
    const page = await client.fetch<{_id: string} | null>(
      `*[_type == "page" && slug.current == $slug][0]{_id}`,
      {slug},
    )
    if (page?._id) redirect(`/studio/intent/edit/id=${page._id};type=page`)
  }

  redirect('/studio/structure/pages;other-pages')
}
