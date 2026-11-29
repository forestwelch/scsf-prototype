import {describe, expect, test} from 'bun:test'
import {getFolderLayoutControl} from '../sanity/components/collapse-folders-state'

describe('Studio folder layout control', () => {
  test('offers a collapse action when previous folders are visible', () => {
    expect(getFolderLayoutControl(false)).toEqual({
      label: 'Collapse previous folders',
      description: 'Hide the folder columns above the current pane to make more room.',
    })
  })

  test('offers a restore action when previous folders are collapsed', () => {
    expect(getFolderLayoutControl(true)).toEqual({
      label: 'Show previous folders',
      description: 'Restore the folder columns above the current pane.',
    })
  })
})
