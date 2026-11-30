'use client'

import {VisualEditing} from 'next-sanity/visual-editing'
import ExitVisualPreview from './ExitVisualPreview'
import {useSyncExternalStore} from 'react'

const subscribeToPreviewFraming = () => () => {}

function getIsEmbeddedSnapshot() {
  return typeof window !== 'undefined' && window.self !== window.top
}

export function useIsPreviewEmbedded() {
  // Server and hydration renders see standalone; the browser-only read switches
  // to the embedded editor frame once mounted, matching ExitVisualPreview's
  // pattern and ensuring SSR / first client render stay in sync.
  const isEmbedded = useSyncExternalStore(
    subscribeToPreviewFraming,
    getIsEmbeddedSnapshot,
    () => false,
  )
  return isEmbedded
}

export default function VisualEditingFrame() {
  const isEmbedded = useIsPreviewEmbedded()

  if (isEmbedded) {
    return <VisualEditing />
  }

  return <ExitVisualPreview />
}