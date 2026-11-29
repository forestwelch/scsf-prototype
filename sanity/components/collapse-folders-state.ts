type FolderToggle = () => void

let toggle: FolderToggle | null = null

export function registerFolderToggle(fn: FolderToggle | null): void {
  toggle = fn
}

export function triggerFolderToggle(): void {
  toggle?.()
}

export function folderToggleLabel(collapsed: boolean): string {
  return collapsed ? 'Show folders' : 'Hide folders'
}