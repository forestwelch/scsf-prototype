import {describe, expect, test} from 'bun:test'
import {contentCard} from '@/sanity/schemaTypes/contentCard'
import {Rule} from '@sanity/schema'

const fields: any[] = (contentCard as any).fields
const currentImageUrlField = fields.find((f: any) => f.name === 'currentImageUrl')

describe('STUDIO-09 ContentCard currentImageUrl validation', () => {
  test('field has validation function defined', () => {
    expect(currentImageUrlField?.validation).toBeDefined()
    expect(typeof currentImageUrlField.validation).toBe('function')
  })

  test('validation produces uri constraint with allowRelative and http/https schemes', () => {
    const rule = new Rule(currentImageUrlField.type)
    const validatedRule = currentImageUrlField.validation(rule)
    const uriRule = validatedRule._rules.find((r: any) => r.flag === 'uri')
    expect(uriRule).toBeDefined()
    expect(uriRule.constraint.options.allowRelative).toBe(true)
    expect(uriRule.constraint.options.scheme.some((s: RegExp) => s.test('http'))).toBe(true)
    expect(uriRule.constraint.options.scheme.some((s: RegExp) => s.test('https'))).toBe(true)
    expect(uriRule.constraint.options.scheme.some((s: RegExp) => s.test('ftp'))).toBe(false)
  })

  const validateUri = (value: string) => {
    const strValue = value || ''
    if (!strValue) return true
    const { allowRelative } = { allowRelative: true }
    let url
    try {
      url = allowRelative ? new URL(strValue, 'http://sanity') : new URL(strValue)
    } catch {
      return false
    }
    if (!allowRelative && url.origin === 'http://sanity' && /^\.*\//.test(strValue))
      return false
    const urlScheme = url.protocol.replace(/:$/, '')
    const schemes = [/^http$/, /^https$/]
    return schemes.some((s) => s.test(urlScheme))
  }

  test('accepts relative SVG path /images/ice-theatre.svg', () => {
    expect(validateUri('/images/ice-theatre.svg')).toBe(true)
  })

  test('accepts absolute https URL', () => {
    expect(validateUri('https://example.com/image.svg')).toBe(true)
  })
})
