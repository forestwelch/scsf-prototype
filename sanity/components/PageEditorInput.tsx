import {useEffect, useRef} from 'react'
import {usePaneRouter} from 'sanity/structure'
import {Button, Flex, Stack, Text} from '@sanity/ui'
import {getPublishedId, useEditState} from 'sanity'
import type {ObjectInputProps} from 'sanity'
import {pageCollections, websiteCollections} from '@/lib/website-collections'
import {fieldFromPaneId} from '@/lib/studio-field-pane'
import {isReservedPageSlug} from '@/lib/website-pages'
import {getDocumentSlug, getPublicDocumentPath} from '@/lib/studio-public-page'
import {GoToPage} from './WebsiteDocumentInput'

const settingsEditor = '/studio/structure/websiteSettings'
const navigationEditor = '/studio/structure/navigation'

function PagePublishingHelp({documentId, documentType, route}: {documentId: string; documentType: string; route?: unknown}) {
  const {draft, published, ready} = useEditState(getPublishedId(documentId), documentType)
  const publishedSlug = getDocumentSlug(published)
  const draftSlug = getDocumentSlug(draft)
  const isCustomPage = documentType === 'page'
  const reservedAddress = publishedSlug !== null && isReservedPageSlug(publishedSlug)
  const collectionLinks = typeof route === 'string' ? pageCollections[route] ?? [] : []
  const websitePath = getPublicDocumentPath(documentType, published, published?.route ?? draft?.route ?? route)
  const previewPath = isCustomPage ? getPublicDocumentPath(documentType, draft ?? published) : websitePath

  if (!ready) return null

  return (
    <Stack space={3}>
      <Flex wrap="wrap" gap={2}>
        <GoToPage path={websitePath} />
        {previewPath && (
          <Button as="a" href={`/studio/presentation?preview=${encodeURIComponent(previewPath)}`}
            mode="ghost" text="Edit on the page" />
        )}
        <Button as="a" href={navigationEditor} mode="ghost" text="Edit menu links" />
        {!isCustomPage && <Button as="a" href={settingsEditor} mode="ghost" text="Website settings" />}
      </Flex>
      {collectionLinks.length > 0 && (
        <Stack space={2}>
          <Text size={1} weight="semibold">Content shown on this page</Text>
          <Flex wrap="wrap" gap={2}>
            {collectionLinks.map((collection) => (
              <Button key={collection} as="a" mode="ghost" text={websiteCollections[collection]}
                href={`/studio/structure/collections;${collection}`} />
            ))}
          </Flex>
        </Stack>
      )}
      {isCustomPage && !published && <Text size={1}>Publish to make this page public.</Text>}
      {isCustomPage && reservedAddress && <Text size={1}>Choose an unused page address.</Text>}
      {isCustomPage && draftSlug && publishedSlug && draftSlug !== publishedSlug && (
        <Text size={1}>Publishing changes the address to /{draftSlug}. Update old links.</Text>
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
