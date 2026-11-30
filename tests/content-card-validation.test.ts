import {describe, expect, test} from 'bun:test'
import {contentCard} from '@/sanity/schemaTypes/contentCard'
import {Rule} from '@sanity/schema'

const fields: any[] = (contentCard as any).fields
const currentImageUrlField = fields.find((f: any) => f.name === 'currentImageUrl')

// Faithful copy of Sanity's stringValidators.uri algorithm
// (mirrors sanity/lib validation, scheme = ['http', 'https'], allowRelative = true)
const DUMMY_ORIGIN = 'http://sanity'
const isRelativeUrl = (url: string) => /^\.*\//.test(url)

function validateUri(value: string | undefined, allowRelative: boolean): boolean {
  const strValue = value || ''
  if (!strValue) return true
  let url: URL
  try {
    url = allowRelative ? new URL(strValue, DUMMY_ORIGIN) : new URL(strValue)
  } catch {
    return false // truly cannot be parsed as a URL
  }
  if (!allowRelative && url.origin === DUMMY_ORIGIN && isRelativeUrl(strValue)) return false
  const scheme = url.protocol.replace(/:$/, '')
  const allowed = [/^http$/, /^https$/]
  return allowed.some((s) => s.test(scheme))
}

describe('STUDIO-09 ContentCard currentImageUrl validation', () => {
  test('field is editable so editors can clear an invalid legacy value', () => {
    expect(currentImageUrlField).toBeDefined()
    expect(currentImageUrlField.readOnly).not.toBe(true)
  })

  test('validation produces uri constraint with allowRelative and http/https schemes', () => {
    const rule = new Rule(currentImageUrlField.type)
    const validatedRule = currentImageUrlField.validation(rule)
    const uriRule = validatedRule._rules.find((r: any) => r.flag === 'uri')
    expect(uriRule).toBeDefined()
    expect(uriRule.constraint.options.allowRelative).toBe(true)
    const scheme = uriRule.constraint.options.scheme as RegExp[]
    expect(scheme.some((s) => s.test('http'))).toBe(true)
    expect(scheme.some((s) => s.test('https'))).toBe(true)
    expect(scheme.some((s) => s.test('ftp'))).toBe(false)
  })

  test('empty value passes so an editor can clear the legacy address', () => {
    expect(validateUri('', true)).toBe(true)
  })

  test('accepts a saved relative SVG path /images/ice-theatre.svg', () => {
    expect(validateUri('/images/ice-theatre.svg', true)).toBe(true)
  })

  test('accepts an absolute https image address', () => {
    expect(validateUri('https://example.com/image.svg', true)).toBe(true)
  })

  test('rejects a scheme not in the allowed list (e.g. ftp://)', () => {
    expect(validateUri('ftp://example.com/image.svg', true)).toBe(false)
  })

  test('rejects a javascript: scheme (e.g. javascript:alert(1))', () => {
    expect(validateUri('javascript:alert(1)', true)).toBe(false)
  })

  test('rejects a data: scheme (e.g. data:image/svg+xml,x)', () => {
    expect(validateUri('data:image/svg+xml,x', true)).toBe(false)
  })

  test('hidden keeps currentImageUrl visible when a value exists even with an image asset', () => {
    const hiddenFn = currentImageUrlField.hidden
    expect(hiddenFn).toBeDefined()
    const isHidden = (card: Record<string, unknown>) => hiddenFn({parent: card})
    // Populated legacy value remains reachable even when image asset is set.
    expect(isHidden({currentImageUrl: '/images/ice-theatre.svg', image: {asset: {_id: 'asset-x'}}})).toBe(false)
    expect(isHidden({currentImageUrl: 'https://example.com/image.svg', image: {asset: {_id: 'asset-y'}}})).toBe(false)
    // Empty legacy value with image asset hides the field.
    expect(isHidden({currentImageUrl: '', image: {asset: {_id: 'asset-z'}}})).toBe(true)
    // Empty legacy value with no image asset hides the field.
    expect(isHidden({currentImageUrl: ''})).toBe(true)
  })
})