'use client'

import {useSyncExternalStore} from 'react'
import {exitVisualPreview} from '@/sanity/lib/preview-actions'

const subscribe = () => () => {}

export default function ExitVisualPreview() {
  const isStandalone = useSyncExternalStore(subscribe, () => window.self === window.top, () => false)
  if (!isStandalone) return null

  return (
    <form action={exitVisualPreview} className="fixed bottom-4 right-4 z-[60]">
      <button type="submit" className="rounded-md bg-brand-royal-blue px-4 py-2 text-sm font-semibold text-white shadow-md">
        Exit preview
      </button>
    </form>
  )
}
