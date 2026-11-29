import {describe, expect, test} from 'bun:test'
import {getCoachTableFields} from '../lib/coach-table-fields'

describe('coach table fields', () => {
  const legacyBio = [{children: [{text: 'Teaches beginners. Primary rink: Ice House · PSA ratings: Gold, Silver'}]}]

  test('reads rink and ratings from an older Bio', () => {
    expect(getCoachTableFields({bio: legacyBio})).toEqual({rink: 'Ice House', psaRatings: 'Gold, Silver'})
  })

  test('prefers the dedicated fields when they have values', () => {
    expect(getCoachTableFields({bio: legacyBio, rink: 'New Rink', psaRatings: 'Bronze'}))
      .toEqual({rink: 'New Rink', psaRatings: 'Bronze'})
  })

  test('falls back to the older Bio when a dedicated field is blank', () => {
    expect(getCoachTableFields({bio: legacyBio, rink: '', psaRatings: '  '}))
      .toEqual({rink: 'Ice House', psaRatings: 'Gold, Silver'})
  })

  test('shows a dash when no value exists', () => {
    expect(getCoachTableFields({})).toEqual({rink: '—', psaRatings: '—'})
  })
})
