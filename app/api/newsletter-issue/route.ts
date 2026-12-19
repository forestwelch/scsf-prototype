import {hostedNewsletterUrl} from '@/lib/newsletter-issue'
import {getSitePage} from '@/lib/sanity.queries'

export async function GET() {
  const page = await getSitePage('/the-inside-edge-newsletter-archive', 'published')
  const url = hostedNewsletterUrl(page?.newsletterCurrentIssueUrl)
  if (!url) return new Response(null, {status: 404})

  try {
    const upstream = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
      next: {revalidate: 60},
    })
    if (!upstream.ok || !upstream.headers.get('content-type')?.startsWith('text/html')) {
      return new Response(null, {status: 502})
    }

    return new Response(upstream.body, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "sandbox allow-popups; default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; font-src https: data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new Response(null, {status: 502})
  }
}
