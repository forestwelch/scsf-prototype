import {CollapseIcon, ExpandIcon} from '@sanity/icons'
import {Button, Card, Stack, Text} from '@sanity/ui'
import {useStructureTool} from 'sanity/structure'
import {getFolderLayoutControl} from './collapse-folders-state'

export default function CollapseFolders() {
  const {layoutCollapsed, setLayoutCollapsed} = useStructureTool()
  const control = getFolderLayoutControl(layoutCollapsed)

  return (
    <Card padding={4} tone="default">
      <Stack space={4}>
        <Text size={2} weight="semibold">
          {control.label}
        </Text>
        <Text muted size={1}>
          {control.description}
        </Text>
        <Button
          data-testid="collapse-folders-toggle"
          icon={layoutCollapsed ? ExpandIcon : CollapseIcon}
          mode="ghost"
          onClick={() => setLayoutCollapsed(!layoutCollapsed)}
          text={control.label}
        />
      </Stack>
    </Card>
  )
}
