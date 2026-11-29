type CoachTableSource = {
  bio?: unknown
  rink?: unknown
  psaRatings?: unknown
}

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

export function getCoachTableFields(coach: CoachTableSource) {
  const legacy = parseCoachBioDetails(coach.bio)
  const rink = typeof coach.rink === 'string' && coach.rink.trim() ? coach.rink.trim() : legacy.rink
  const psaRatings = typeof coach.psaRatings === 'string' && coach.psaRatings.trim()
    ? coach.psaRatings.trim()
    : legacy.psaRatings
  return {rink: rink ?? '—', psaRatings: psaRatings ?? '—'}
}
