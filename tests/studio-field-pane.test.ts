import {describe, expect, test} from 'bun:test'
import {fieldFromPaneId, fieldPaneId} from '../lib/studio-field-pane'

describe('Studio field pane ids', () => {
  test('encodes and decodes a top-level field', () => {
    const id = fieldPaneId('site-page-home', 'homeNewsHeading')
    expect(id).toBe('site-page-home-field-homeNewsHeading')
    expect(fieldFromPaneId(id)).toBe('homeNewsHeading')
  })

  test('encodes and decodes a nested field path', () => {
    const id = fieldPaneId('site-page-programs', 'cardGroups.teams.cards')
    expect(fieldFromPaneId(id)).toBe('cardGroups.teams.cards')
  })

  test('leaves a plain document pane without a field', () => {
    expect(fieldPaneId('site-page-home')).toBe('site-page-home')
    expect(fieldFromPaneId('site-page-home')).toBeUndefined()
    expect(fieldFromPaneId()).toBeUndefined()
  })
})
