export function isSanityStudioPath(pathname: string) {
  return pathname === '/studio' || pathname.startsWith('/studio/') || pathname.endsWith('/studio')
}


export function getPageEditorPath(pathname: string) {
  const page = pathname.replace(/\/+$/, '')
  return `${page || '/home'}/studio`
}

export function studioSessionHintKey(projectId: string) {
  return `scsf-studio-session-${projectId}`
}
