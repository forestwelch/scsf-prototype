const fieldMarker = '-field-'

export function fieldPaneId(documentId: string, field?: string): string {
  return field ? `${documentId}${fieldMarker}${field}` : documentId
}

export function fieldFromPaneId(paneId?: string): string | undefined {
  if (!paneId) return undefined
  const index = paneId.indexOf(fieldMarker)
  return index === -1 ? undefined : paneId.slice(index + fieldMarker.length)
}
