import {AddIcon} from '@sanity/icons'
import {Box, Stack, Text} from '@sanity/ui'
import {IntentButton, useTemplatePermissions} from 'sanity'
import type {InitialValueTemplateItem} from 'sanity'

const pageTemplates: InitialValueTemplateItem[] = [
  {id: 'page', schemaType: 'page', templateId: 'page', type: 'initialValueTemplateItem'},
]

export default function AddPagePane() {
  const [permissions, loading] = useTemplatePermissions({templateItems: pageTemplates})
  const canCreate = permissions?.some((permission) => permission.granted)

  return (
    <Box padding={4}>
      <Stack space={4}>
        <Text size={2}>Add a standalone page, such as a club policy or program information.</Text>
        <Text size={1}>
          Give it a title, generate its address, and add the content. Use Publish when the page is
          ready to go on the website.
        </Text>
        <Text size={1}>
          To put the page in the main menu, use Move submenu links under a section in Pages to add the link
          and publish the menu too.
        </Text>
        <Box>
          <IntentButton
            intent="create"
            params={{type: 'page', template: 'page'}}
            icon={AddIcon}
            text="Create page"
            tone="primary"
            disabled={loading || !canCreate}
          />
        </Box>
        {!loading && !canCreate && (
          <Text size={1}>Your account needs permission to create pages.</Text>
        )}
      </Stack>
    </Box>
  )
}
