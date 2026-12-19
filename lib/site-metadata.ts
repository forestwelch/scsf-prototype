import type {Metadata} from 'next'
import {getSitePage} from './sanity.queries'

export function siteMetadata(route: string, defaults: {title: string; description: string}) {
  return async function generateMetadata(): Promise<Metadata> {
    const page = await getSitePage(route, 'published')
    return {
      title: page?.seoTitle?.trim() || defaults.title,
      description: page?.seoDescription?.trim() || defaults.description,
    }
  }
}
