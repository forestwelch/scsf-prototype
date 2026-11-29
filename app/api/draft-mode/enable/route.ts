import {urlSearchParamPreviewPathname} from '@sanity/preview-url-secret'
import {defineEnableDraftMode} from 'next-sanity/draft-mode'
import {client} from '@/sanity/lib/client'
import {previewReadToken} from '@/sanity/lib/preview-token'

export function GET(request: Request) {
  if (!previewReadToken) {
    return new Response('Visual editing needs SANITY_API_READ_TOKEN on the website server.', {
      status: 503,
      headers: {'Cache-Control': 'no-store'},
    })
  }

  const url = new URL(request.url)
  const path = url.searchParams.get(urlSearchParamPreviewPathname)
  if (path && (!path.startsWith('/') || /^\/[\/\\]/.test(path))) {
    return new Response('Preview address must be a website path.', {status: 400})
  }

  return defineEnableDraftMode({client: client.withConfig({token: previewReadToken})}).GET(request)
}
