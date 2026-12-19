import type {ReactNode} from 'react'
import {type SitePage} from '@/lib/sanity.queries'
import SitePageContent, {CustomPageBody} from './SitePageContent'
import SitePageHeader from './SitePageHeader'

export default function SitePageFrame({route, page, actions, children}: {
  route: string
  page?: SitePage | null
  actions?: ReactNode
  children: ReactNode
}) {
  if (page?.useCustomContent && page.content?.length) return <CustomPageBody page={page} />
  return (
    <div className="min-h-screen bg-brand-off-white">
      <SitePageHeader route={route}>{actions}</SitePageHeader>
      {children}
      <SitePageContent route={route} />
    </div>
  )
}
