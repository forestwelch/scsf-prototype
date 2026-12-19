const newsletterOrigin = 'https://gvxwlqyeqlq01lkb.public.blob.vercel-storage.com'

export function hostedNewsletterUrl(value?: string): URL | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.origin === newsletterOrigin && !url.username && !url.password
      && /^\/uploads\/[a-z\d-]+\.html$/i.test(url.pathname)
      ? url
      : null
  } catch {
    return null
  }
}
