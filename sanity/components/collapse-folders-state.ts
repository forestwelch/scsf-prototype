export type FolderLayoutControl = {
  label: string
  description: string
}

export function getFolderLayoutControl(collapsed: boolean): FolderLayoutControl {
  return collapsed
    ? {
        label: 'Show previous folders',
        description: 'Restore the folder columns above the current pane.',
      }
    : {
        label: 'Collapse previous folders',
        description: 'Hide the folder columns above the current pane to make more room.',
      }
}
