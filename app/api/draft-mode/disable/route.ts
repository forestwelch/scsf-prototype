import {cookies, draftMode} from 'next/headers'
import {perspectiveCookieName} from '@sanity/preview-url-secret/constants'
import {redirect} from 'next/navigation'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const target = new URL(url.searchParams.get('path') || '/', url.origin)
  const safePath =
    target.origin === url.origin ? `${target.pathname}${target.search}${target.hash}` : '/'

  ;(await draftMode()).disable()

  const cookieStore = await cookies()
  cookieStore.delete(perspectiveCookieName)

  redirect(safePath)
}
