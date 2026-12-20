import registry from './page-editorial-copy-data.json'

type CopyField = {title: string; section: string; value: string; kind: string}
type EditorialCopy = Partial<Record<string, string>>

export const editorialFields: Record<string, Record<string, CopyField>> = registry

export function editorialFieldName(route: string, key: string) {
  const prefix = route.slice(1).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
  return `${prefix}${key.charAt(0).toUpperCase()}${key.slice(1).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())}`
}

export function getPageEditorialCopy(route: string, stored?: EditorialCopy) {
  return Object.fromEntries(Object.keys(editorialFields[route] ?? {}).map((key) => [
    key, stored?.[editorialFieldName(route, key)],
  ]))
}

export function isLegacyOrganizationName(route: string, key: string) {
  return route === '/contact' && key === 'theSkatingClubOfSan'
}

export function getEditorialCopyDefaults(route: string) {
  return Object.fromEntries(Object.entries(editorialFields[route] ?? {}).filter(([key]) => !isLegacyOrganizationName(route, key)).map(([key, field]) => [
    editorialFieldName(route, key), field.value,
  ]))
}
