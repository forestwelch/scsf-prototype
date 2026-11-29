import {describe, expect, test} from 'bun:test'
import {getPageEditorPath, isSanityStudioPath} from '../lib/studio-path'

describe('Studio full-screen routes', () => {
  test('recognizes Studio routes and page edit shortcuts', () => {
    expect(isSanityStudioPath('/studio')).toBe(true)
    expect(isSanityStudioPath('/studio/structure/pages')).toBe(true)
    expect(isSanityStudioPath('/events/studio')).toBe(true)
  })

  test('leaves public page routes in the normal site shell', () => {
    expect(isSanityStudioPath('/events')).toBe(false)
    expect(isSanityStudioPath('/membership')).toBe(false)
  })
})


describe('public page editor links', () => {
  test('opens the Home editor instead of the Studio landing page', () => {
    expect(getPageEditorPath('/')).toBe('/home/studio')
  })

  test('opens the matching editor for a page or detail record', () => {
    expect(getPageEditorPath('/membership/')).toBe('/membership/studio')
    expect(getPageEditorPath('/announcements/rink-reopening-new-website')).toBe('/announcements/rink-reopening-new-website/studio')
  })
})
