function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function blockText(block: unknown): string {
  if (!isRecord(block) || !Array.isArray(block.children)) return ''
  return block.children
    .map((child) => isRecord(child) && typeof child.text === 'string' ? child.text : '')
    .join('')
}

export function parseCoachBioDetails(bio: unknown) {
  const text = Array.isArray(bio) ? bio.map(blockText).join('') : ''
  return {
    rink: text.match(/Primary rink: ([^·]+)/)?.[1]?.trim(),
    psaRatings: text.match(/PSA ratings: (.+)/)?.[1]?.trim(),
  }
}
