'use client'

import {useSyncExternalStore} from 'react'

const subscribe = () => () => {}

export default function ExitVisualPreview() {
  const isStandalone = useSyncExternalStore(subscribe, () => window.self === window.top, () => false)
  if (!isStandalone) return null

  const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'

  return (
    <form action="/api/draft-mode/disable" method="GET" className="fixed bottom-4 right-4 z-[60]">
      <input type="hidden" name="path" value={currentPath} />
      <button type="submit" className="rounded-md bg-brand-royal-blue px-4 py-2 text-sm font-semibold text-white shadow-md">
        Exit preview
      </button>
    </form>
  )
}