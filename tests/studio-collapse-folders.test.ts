import {describe, expect, test} from 'bun:test'
import {
  folderToggleLabel,
  registerFolderToggle,
  triggerFolderToggle,
} from '../sanity/components/collapse-folders-state'

describe('Studio folder layout control', () => {
  test('offers a hide action when previous folders are visible', () => {
    expect(folderToggleLabel(false)).toBe('Hide folders')
  })

  test('offers a show action when previous folders are hidden', () => {
    expect(folderToggleLabel(true)).toBe('Show folders')
  })

  test('triggers the registered toggle callback', () => {
    let calls = 0
    registerFolderToggle(() => { calls += 1 })
    triggerFolderToggle()
    expect(calls).toBe(1)
    registerFolderToggle(null)
  })

  test('does nothing when no toggle is registered', () => {
    registerFolderToggle(null)
    expect(() => triggerFolderToggle()).not.toThrow()
  })
})