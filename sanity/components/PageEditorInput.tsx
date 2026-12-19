import {useEffect, useRef} from 'react'
import {usePaneRouter} from 'sanity/structure'
import {Box, Stack, Text} from '@sanity/ui'
import {getPublishedId, useEditState} from 'sanity'
import type {ObjectInputProps} from 'sanity'
import {fieldFromPaneId} from '@/lib/studio-field-pane'
import {isReservedPageSlug} from '@/lib/website-pages'
import {getDocumentSlug, getPublicDocumentPath} from '@/lib/studio-public-page'
import {GoToPage} from './WebsiteDocumentInput'

const settingsEditor = '/studio/structure/websiteSettings'
const coachesEditor = '/studio/structure/pages;coaches-directory'

const relatedSettings: Record<string, string> = {
  '/about': 'Edit club contact details and rink address',
  '/contact': 'Edit the contact recipient and social links',
  '/programs': 'Edit the shared EMS registration link',
  '/resources': 'Edit shared registration links and rink details',
}

const navigationEditor = '/studio/intent/edit/id=navigation;type=navigation'

function PagePublishingHelp({documentId, documentType, route}: {documentId: string; documentType: string; route?: unknown}) {
  const {draft, published, ready} = useEditState(getPublishedId(documentId), documentType)
  const publishedSlug = getDocumentSlug(published)
  const draftSlug = getDocumentSlug(draft)
  const isCustomPage = documentType === 'page'
  const reservedAddress = publishedSlug !== null && isReservedPageSlug(publishedSlug)
  const websitePath = getPublicDocumentPath(documentType, published, published?.route ?? draft?.route ?? route)

  if (!ready) return null

  return (
    <Stack space={3}>
      <Box><GoToPage path={websitePath} /></Box>
      {!isCustomPage && typeof route === 'string' && relatedSettings[route] && (
        <Text size={1}><a href={settingsEditor}>{relatedSettings[route]}</a></Text>
      )}
      {(route === '/resources' || route === '/scsf-coaches') && (
        <Text size={1}><a href={coachesEditor}>Manage coaches shown on both pages</a></Text>
      )}
      {isCustomPage && !published && <Text size={1}>Publish to make this page public.</Text>}
      {isCustomPage && reservedAddress && <Text size={1}>Choose an unused page address.</Text>}
      {isCustomPage && draftSlug && publishedSlug && draftSlug !== publishedSlug && (
        <Text size={1}>Publishing changes the address to /{draftSlug}. Update old links.</Text>
      )}
      {isCustomPage && (
        <Text size={1}><a href={navigationEditor} target="_blank" rel="noreferrer">Edit menu links</a></Text>
      )}
    </Stack>
  )
}

export function PageEditorInput(props: ObjectInputProps) {
  const documentId = props.value?._id
  const {groupIndex, siblingIndex, routerPanesState} = usePaneRouter()
  const pane = routerPanesState?.[groupIndex]?.[siblingIndex]
  const field = props.schemaType.name === 'sitePage' ? fieldFromPaneId(pane?.id) : undefined
  const {onPathFocus} = props
  const focused = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!field || focused.current === field || pane?.params?.path) return
    focused.current = field
    onPathFocus(field.split('.'))
  }, [field, onPathFocus, pane?.params?.path])

  const route = props.value?.route
  return (
    <Stack space={4}>
      {typeof documentId === 'string' && (
        <PagePublishingHelp documentId={documentId} documentType={props.schemaType.name} route={route} />
      )}
      {props.renderDefault(props)}
    </Stack>
  )
}
