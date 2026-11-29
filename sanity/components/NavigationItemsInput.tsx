import {useId, useState} from 'react'
import {Button, Card, Select, Stack, Text} from '@sanity/ui'
import {insert, PatchEvent, setIfMissing, unset} from 'sanity'
import type {ArrayOfObjectsInputProps, Path} from 'sanity'

type SubmenuLink = {_key: string; _type: 'navChild'; label?: string}
type MenuItem = {_key: string; label?: string; highlightButton?: boolean; children?: unknown[]}

function isMenuItem(value: unknown): value is MenuItem {
  return !!value && typeof value === 'object' && '_key' in value && typeof value._key === 'string'
    && (!('children' in value) || Array.isArray(value.children))
    && (!('label' in value) || typeof value.label === 'string')
    && (!('highlightButton' in value) || typeof value.highlightButton === 'boolean')
}

function isSubmenuLink(value: unknown): value is SubmenuLink {
  return !!value && typeof value === 'object' && '_key' in value && typeof value._key === 'string'
    && '_type' in value && value._type === 'navChild'
    && (!('label' in value) || typeof value.label === 'string')
}

export default function NavigationItemsInput(props: ArrayOfObjectsInputProps) {
  const id = useId()
  const [selectedLink, setSelectedLink] = useState('')
  const [destination, setDestination] = useState('')
  const [message, setMessage] = useState('')
  const items = (props.value ?? []).filter(isMenuItem)
  const links = items.flatMap((group) => (group.children ?? []).filter(isSubmenuLink)
    .map((link) => ({id: JSON.stringify([group._key, link._key]), group, link})))
  const selection = links.find((item) => item.id === selectedLink)
  const destinations = items.filter((item) => item._key !== selection?.group._key && !item.highlightButton && item.label)
  const target = destinations.find((item) => item._key === destination)

  function moveLink() {
    if (props.readOnly || !selection || !target) return
    const destinationPath: Path = [{_key: target._key}, 'children']
    const sourcePath: Path = [{_key: selection.group._key}, 'children', {_key: selection.link._key}]
    // Keep the existing link, including its reference, URL, and display settings.
    // Use a fresh key in case both submenus already contain the same key.
    const movedLink = {...selection.link, _key: crypto.randomUUID()}
    props.onChange(PatchEvent.from([
      setIfMissing([], destinationPath),
      insert([movedLink], 'after', [...destinationPath, -1]),
      unset(sourcePath),
    ]))
    setMessage(`Moved ${selection.link.label || 'link'} to ${target.label}. Publish to update the website menu.`)
    setSelectedLink('')
    setDestination('')
  }

  return (
    <Stack space={4}>
      {!props.readOnly && links.length > 0 && (
        <Card border radius={2} padding={3}>
          <Stack space={3}>
            <Text size={1} weight="semibold">Move a submenu link</Text>
            <label htmlFor={`${id}-link`}><Text size={1}>Link to move</Text></label>
            <Select id={`${id}-link`} value={selectedLink} onChange={(event) => {
              setSelectedLink(event.currentTarget.value)
              setDestination('')
              setMessage('')
            }}>
              <option value="">Choose a link</option>
              {links.map(({id: linkId, group, link}) => (
                <option value={linkId} key={linkId}>{group.label || 'Untitled menu'} → {link.label || 'Untitled link'}</option>
              ))}
            </Select>
            <label htmlFor={`${id}-destination`}><Text size={1}>Move to</Text></label>
            <Select id={`${id}-destination`} value={destination} disabled={!selection}
              onChange={(event) => setDestination(event.currentTarget.value)}>
              <option value="">Choose a menu</option>
              {destinations.map((item) => <option value={item._key} key={item._key}>{item.label}</option>)}
            </Select>
            <div><Button text="Move link" mode="ghost" disabled={!target || !selection} onClick={moveLink} /></div>
            {message && <div role="status"><Text size={1}>{message}</Text></div>}
          </Stack>
        </Card>
      )}
      {props.renderDefault(props)}
    </Stack>
  )
}
