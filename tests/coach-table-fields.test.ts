import {describe, expect, test} from 'bun:test'
import {parseCoachBioDetails} from '../lib/coach-table-fields'

describe('legacy coach data migration', () => {
  test('reads rink and ratings from an older Bio', () => {
    const bio = [{children: [{text: 'Teaches beginners. Primary rink: Ice House · PSA ratings: Gold, Silver'}]}]
    expect(parseCoachBioDetails(bio)).toEqual({rink: 'Ice House', psaRatings: 'Gold, Silver'})
  })

  test('leaves missing coach details unset', () => {
    expect(parseCoachBioDetails([{children: [{text: 'Teaches beginners.'}]}]))
      .toEqual({rink: undefined, psaRatings: undefined})
  })
})
