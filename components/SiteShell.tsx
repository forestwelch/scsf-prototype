'use client'

import {usePathname} from 'next/navigation'
import {isSanityStudioPath} from '@/lib/studio-path'

export default function SiteShell({children, header, footer, editing}: {
  children: React.ReactNode
  header: React.ReactNode
  footer: React.ReactNode
  editing?: React.ReactNode
}) {
  const pathname = usePathname() || '/'

  // Sanity Studio owns the full viewport. Rendering the public site's sticky
  // header/footer over Studio can cover the editing controls, including Publish.
  if (isSanityStudioPath(pathname)) {
    return <div className="sanity-studio-shell">{children}</div>
  }

  return (
    <div className="club-site flex min-h-screen flex-col wrap-anywhere">
      {header}
      <main className="flex-grow">{children}</main>
      {footer}
      {editing}
    </div>
  )
}
