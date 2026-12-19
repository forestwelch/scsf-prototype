'use client'

import Link from 'next/link'
import type {Subscription} from 'rxjs'
import {useEffect, useState} from 'react'
import {usePathname} from 'next/navigation'
import {getPageEditorPath, studioSessionHintKey} from '@/lib/studio-path'
import {dataset, projectId} from '@/sanity/env'

const linkStyle = 'text-brand-golden-yellow underline underline-offset-4 hover:text-white'

export default function FooterEditorLinks({visualEditingAvailable}: {visualEditingAvailable: boolean}) {
  const pathname = usePathname()
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    let mounted = true
    let subscription: Subscription | undefined

    const hint = studioSessionHintKey(projectId)
    const tokenKey = `__studio_auth_token_${projectId}`

    try {
      if (!localStorage.getItem(hint) && !localStorage.getItem(tokenKey)) return
    } catch {
      return
    }

    void import('sanity').then(({createAuthStore}) => {
      if (!mounted) return
      subscription = createAuthStore({projectId, dataset}).state.subscribe({
        next: ({authenticated, currentUser}) => {
          const active = authenticated && currentUser !== null
          if (!active) localStorage.removeItem(hint)
          setSignedIn(active)
        },
        error: () => setSignedIn(false),
      })
    }).catch(() => {
      if (mounted) setSignedIn(false)
    })

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  if (!signedIn) return null

  return (
    <nav aria-label="Club editors" className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
      {pathname && (
        <>
          <Link href={getPageEditorPath(pathname)} prefetch={false} className={linkStyle}>Edit this page</Link>
          {visualEditingAvailable && <Link href={`/studio/presentation?preview=${encodeURIComponent(pathname)}`} prefetch={false} className={linkStyle}>Edit visually</Link>}
        </>
      )}
    </nav>
  )
}
