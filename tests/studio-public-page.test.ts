import {describe, expect, test} from 'bun:test'
import {getPublicDocumentPath} from '../lib/studio-public-page'

describe('Go to page destinations', () => {
  test('opens the published address or the collection while a record is in draft', () => {
    expect(getPublicDocumentPath('page', {slug: {current: 'club-bylaws'}})).toBe('/club-bylaws')
    expect(getPublicDocumentPath('page', null)).toBeNull()
    expect(getPublicDocumentPath('page', {slug: {current: 'membership'}})).toBeNull()
    expect(getPublicDocumentPath('event', {slug: {current: 'annual-gala'}})).toBe('/events/annual-gala')
    expect(getPublicDocumentPath('event', null)).toBe('/events')
    expect(getPublicDocumentPath('announcement', {slug: {current: 'news'}, archived: true})).toBe('/announcements')
  })

  test('opens the matching public section or published record', () => {
    expect(getPublicDocumentPath('sitePage', null, '/')).toBe('/')
    expect(getPublicDocumentPath('siteSettings', {})).toBeNull()
    expect(getPublicDocumentPath('membershipCategory', {_id: 'adult'})).toBe('/membership#membership-category-adult')
    expect(getPublicDocumentPath('boardMember', null)).toBe('/about#board')
    expect(getPublicDocumentPath('testPassed', {})).toBe('/tests-passed#test-records')
  })
})
