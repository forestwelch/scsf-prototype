import {cookies, draftMode} from 'next/headers'
import {perspectiveCookieName} from '@sanity/preview-url-secret/constants'
import {redirect} from 'next/navigation'

function safeRedirectPath(requestUrl: URL) {
  const requestedPath = requestUrl.searchParams.get('path') || '/'

  if (!requestedPath.startsWith('/') || requestedPath.startsWith('//') || requestedPath.startsWith('/\\')) {
    return '/'
  }

  try {
    const target = new URL(requestedPath, requestUrl.origin)
    if (
      target.origin !== requestUrl.origin ||
      target.pathname.startsWith('//') ||
      target.pathname.startsWith('/\\')
    ) {
      return '/'
    }
    return `${target.pathname}${target.search}${target.hash}`
  } catch {
    return '/'
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const safePath = safeRedirectPath(url)

  ;(await draftMode()).disable()

  const cookieStore = await cookies()
  cookieStore.delete(perspectiveCookieName)

  redirect(safePath)
}
