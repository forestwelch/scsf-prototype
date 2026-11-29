import {CollapseIcon, ExpandIcon} from '@sanity/icons'
import {Button, Tooltip} from '@sanity/ui'
import {useStructureTool} from 'sanity/structure'
import {folderToggleLabel} from './collapse-folders-state'

export default function CollapseFolders() {
  const {layoutCollapsed, setLayoutCollapsed} = useStructureTool()
  const label = folderToggleLabel(layoutCollapsed)

  return (
    <Tooltip content={label}>
      <Button
        aria-label={label}
        aria-pressed={layoutCollapsed}
        data-testid="collapse-folders-toggle"
        icon={layoutCollapsed ? ExpandIcon : CollapseIcon}
        mode="bleed"
        onClick={() => setLayoutCollapsed(!layoutCollapsed)}
        text={label}
      />
    </Tooltip>
  )
}