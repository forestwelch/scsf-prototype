import {cookies, draftMode} from 'next/headers'
import {perspectiveCookieName} from '@sanity/preview-url-secret/constants'
import {redirect} from 'next/navigation'
import {urlSearchParamPreviewPathname} from '@sanity/preview-url-secret'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const path = url.searchParams.get('path') || '/'
  const safePath = path.startsWith('/') && !/^\/[\/\\]/.test(path) ? path : '/'

  ;(await draftMode()).disable()

  const cookieStore = await cookies()
  cookieStore.delete(perspectiveCookieName)

  redirect(safePath)
}