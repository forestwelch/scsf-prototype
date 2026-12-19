import {stegaClean} from 'next-sanity'
import {Fragment, type ReactNode} from 'react'

export default function OrderedPageSections({
  order, sections,
}: {
  order?: readonly string[]
  sections: Record<string, ReactNode>
}) {
  const keys = new Set([...stegaClean(order ?? []), ...Object.keys(sections)])
  return Array.from(keys, (key) => Object.hasOwn(sections, key)
    ? <Fragment key={key}>{sections[key]}</Fragment>
    : null)
}
