import {useEffect} from 'react'
import {type LayoutProps, useCurrentUser} from 'sanity'
import {studioSessionHintKey} from '@/lib/studio-path'
import {projectId} from '../env'

export function StudioSessionHint(props: LayoutProps) {
  const user = useCurrentUser()
  useEffect(() => {
    try {
      if (user) localStorage.setItem(studioSessionHintKey(projectId), '1')
      else localStorage.removeItem(studioSessionHintKey(projectId))
    } catch {
      // The editor still works when a browser blocks local storage.
    }
  }, [user])

  return props.renderDefault(props)
}
