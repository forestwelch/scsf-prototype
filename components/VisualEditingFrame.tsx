'use client'

import {VisualEditing} from 'next-sanity/visual-editing'
import ExitVisualPreview from './ExitVisualPreview'
import {useState, useEffect} from 'react'

export default function VisualEditingFrame() {
  // The iframe state is only known after the browser mounts the page. Start
  // with the standalone treatment so server and client markup match, then
  // switch to the embedded editor only inside Studio Presentation.
  const [isEmbedded, setIsEmbedded] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsEmbedded(window.self !== window.top)
  }, [])

  if (isEmbedded) {
    return <VisualEditing />
  }

  return <ExitVisualPreview />
}
