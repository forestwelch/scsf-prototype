import {ArrowTopRightIcon} from '@sanity/icons'
import {Box, Button, Stack} from '@sanity/ui'
import {getPublishedId, useEditState} from 'sanity'
import type {ObjectInputProps} from 'sanity'
import {getPublicDocumentPath} from '@/lib/studio-public-page'

export function GoToPage({path}: {path: string | null}) {
  if (!path) {
    return <Button text="Go to page" icon={ArrowTopRightIcon} mode="ghost" disabled />
  }
  return (
    <Button as="a" href={path} target="_blank" rel="noopener noreferrer"
      text="Go to page" icon={ArrowTopRightIcon} tone="primary" mode="ghost" />
  )
}

function WebsiteDocumentLink({id, type}: {id: string; type: string}) {
  const {published, ready} = useEditState(getPublishedId(id), type)
  if (!ready) return null
  const path = getPublicDocumentPath(type, published)

  return <Box><GoToPage path={path} /></Box>
}

export function WebsiteDocumentInput(props: ObjectInputProps) {
  const id = props.value?._id
  const type = props.schemaType.name

  return (
    <Stack space={4}>
      {typeof id === 'string' && <WebsiteDocumentLink id={id} type={type} />}
      {props.renderDefault(props)}
    </Stack>
  )
}
