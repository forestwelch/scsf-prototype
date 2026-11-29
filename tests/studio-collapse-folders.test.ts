import {describe, expect, test} from 'bun:test'
import {folderToggleLabel} from '../sanity/components/collapse-folders-state'

describe('Studio folder layout control', () => {
  test('offers a hide action when previous folders are visible', () => {
    expect(folderToggleLabel(false)).toBe('Hide folders')
  })

  test('offers a show action when previous folders are hidden', () => {
    expect(folderToggleLabel(true)).toBe('Show folders')
  })
})