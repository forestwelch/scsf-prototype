import {useEffect} from 'react'
import {useStructureTool} from 'sanity/structure'
import {registerFolderToggle} from './collapse-folders-state'

export default function CollapseFolders() {
  const {layoutCollapsed, setLayoutCollapsed} = useStructureTool()

  useEffect(() => {
    registerFolderToggle(() => setLayoutCollapsed(!layoutCollapsed))
    return () => registerFolderToggle(null)
  }, [layoutCollapsed, setLayoutCollapsed])

  return null
}