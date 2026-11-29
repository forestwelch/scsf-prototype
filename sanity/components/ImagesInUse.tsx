'use client'

import Link from 'next/link'
import {useEffect, useState} from 'react'
import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {useClient} from 'sanity'
import {apiVersion} from '../env'
import {cardGroups} from '@/lib/content-cards'
import {quickLinkIcons} from '@/lib/home-page-defaults'

type ImageRecord = {id: string; title: string; url?: string; active?: boolean}
type PageImage = {key: string; title: string; url?: string}
type ImageSources = {
  logo?: string
  slides: ImageRecord[]
  quickLinks: PageImage[]
  pages: Array<{
    id: string; title: string; route: string; url?: string
    groups: Partial<Record<keyof typeof cardGroups, PageImage[]>>
  }>
}

const query = `{
  "logo": *[_type == "siteSettings"][0]{"url": coalesce(headerLogo.asset->url, headerLogoUrl)}.url,
  "slides": *[_type == "heroSlide"] | order(order asc) {
    "id": _id, "title": headline, "url": coalesce(backgroundImage.asset->url, imageUrl), active
  },
  "quickLinks": *[_id == "site-page-home"][0].homeQuickLinks[]{
    "key": _key, "title": label, "url": image.asset->url
  },
  "pages": *[_type == "sitePage"] | order(route asc) {
    "id": _id, title, route, "url": featuredImage.asset->url,
    "groups": cardGroups {
      ${Object.keys(cardGroups).map((group) =>
        `"${group}": ${group}.cards[]{"key": _key, title, "url": coalesce(image.asset->url, currentImageUrl)}`,
      ).join(', ')}
    }
  }
}`

function editImage(type: string, id: string, path: string, preview: string) {
  return `/studio/presentation/${type}/${encodeURIComponent(id)}/${encodeURIComponent(path)}?preview=${encodeURIComponent(preview)}`
}

function ImageRow({title, url, page, editor, action = 'Change image'}: {
  title: string; url?: string; page: string; editor: string; action?: string
}) {
  return (
    <Card border padding={3} radius={2}>
      <Stack space={3}>
        <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
          <Text weight="semibold">{title}</Text>
          <Flex gap={3} wrap="wrap">
            <Text size={1}><a className="underline underline-offset-2" href={page} target="_blank" rel="noreferrer">View on site</a></Text>
            <Text size={1}><Link className="underline underline-offset-2" href={editor}>{action}</Link></Text>
          </Flex>
        </Flex>
        {url ? <Text size={1} muted><a href={url} target="_blank" rel="noreferrer" style={{overflowWrap: 'anywhere'}}>{url}</a></Text>
          : <Text size={1} muted>No image selected</Text>}
      </Stack>
    </Card>
  )
}

export default function ImagesInUse() {
  const client = useClient({apiVersion})
  const [images, setImages] = useState<ImageSources>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    client.fetch<ImageSources>(query, {}, {perspective: 'drafts', signal: controller.signal})
      .then(setImages)
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [client])

  return (
    <Box padding={4}>
      <Stack space={3}>
        <Text size={1}><Link className="underline underline-offset-2" href="/studio/media">Browse and upload files in the Image library</Link></Text>
        {failed && <Text role="alert">Images couldn’t load. Reopen this pane to retry.</Text>}
        {!failed && !images && <Text role="status">Loading images…</Text>}
        {images && <>
          <ImageRow title="Club logo" url={images.logo} page="/#website-menu"
            editor={editImage('siteSettings', 'siteSettings', 'headerLogo', '/')} />
          {images.pages.flatMap((page) => [
            ...(page.url ? [<ImageRow key={page.id} title={`${page.title || 'Home'} · Page image`} url={page.url} page={page.route}
              editor={editImage('sitePage', page.id, 'featuredImage', page.route)} />] : []),
            ...Object.entries(page.groups ?? {}).flatMap(([group, cards]) => (cards ?? []).filter((card) => card.url).map((card) => (
              <ImageRow key={`${page.id}:${group}:${card.key}`} title={`${page.title} · ${card.title}`} url={card.url} page={page.route}
                action={`Open ${cardGroups[group as keyof typeof cardGroups].title}`}
                editor={editImage('sitePage', page.id, `cardGroups.${group}.cards`, page.route)} />
            ))),
          ])}
          {(images.quickLinks ?? []).map((card) => {
            const url = card.url ?? (Object.hasOwn(quickLinkIcons, card.key) ? quickLinkIcons[card.key].url : undefined)
            if (!url) return null
            return <ImageRow key={card.key} title={`Home · ${card.title}`} url={url} page="/"
              action="Open Quick Links" editor={editImage('sitePage', 'site-page-home', 'homeQuickLinks', '/')} />
          })}
          {images.slides.map((slide) => (
            <ImageRow key={slide.id} title={`Home slide · ${slide.title}${slide.active ? '' : ' (hidden)'}`} url={slide.url}
              page="/#home-slides" editor={editImage('heroSlide', slide.id, 'backgroundImage', '/')} />
          ))}
        </>}
      </Stack>
    </Box>
  )
}
