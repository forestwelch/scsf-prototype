import { describe, expect, test } from 'bun:test'
import { formatBatchDate, getMonthOptions, getYearOptions, parseBatchDate } from '../sanity/tools/importTestsPassed/batch-date'

describe('batch-date helpers', () => {
  test('formatBatchDate combines month and year as YYYY-MM', () => {
    expect(formatBatchDate('01', '2025')).toBe('2025-01')
    expect(formatBatchDate('12', '2024')).toBe('2024-12')
    expect(formatBatchDate('06', '1999')).toBe('1999-06')
  })

  test('parseBatchDate extracts month and year from YYYY-MM', () => {
    expect(parseBatchDate('2025-01')).toEqual({ year: '2025', month: '01' })
    expect(parseBatchDate('2024-12')).toEqual({ year: '2024', month: '12' })
    expect(parseBatchDate('1999-06')).toEqual({ year: '1999', month: '06' })
  })

  test('parseBatchDate returns null for invalid formats', () => {
    expect(parseBatchDate('2025')).toBeNull()
    expect(parseBatchDate('01-2025')).toBeNull()
    expect(parseBatchDate('2025/01')).toBeNull()
    expect(parseBatchDate('')).toBeNull()
    expect(parseBatchDate('invalid')).toBeNull()
  })

  test('getMonthOptions returns 12 months with zero-padded values and full names', () => {
    const months = getMonthOptions()
    expect(months).toHaveLength(12)
    expect(months[0]).toEqual({ value: '01', title: 'January' })
    expect(months[1]).toEqual({ value: '02', title: 'February' })
    expect(months[2]).toEqual({ value: '03', title: 'March' })
    expect(months[3]).toEqual({ value: '04', title: 'April' })
    expect(months[4]).toEqual({ value: '05', title: 'May' })
    expect(months[5]).toEqual({ value: '06', title: 'June' })
    expect(months[6]).toEqual({ value: '07', title: 'July' })
    expect(months[7]).toEqual({ value: '08', title: 'August' })
    expect(months[8]).toEqual({ value: '09', title: 'September' })
    expect(months[9]).toEqual({ value: '10', title: 'October' })
    expect(months[10]).toEqual({ value: '11', title: 'November' })
    expect(months[11]).toEqual({ value: '12', title: 'December' })
  })

  test('getYearOptions returns current year first down to 1900', () => {
    const currentYear = new Date().getFullYear()
    const years = getYearOptions()
    expect(years[0]).toEqual({ value: String(currentYear), title: String(currentYear) })
    expect(years[years.length - 1]).toEqual({ value: '1900', title: '1900' })
    expect(years).toHaveLength(currentYear - 1900 + 1)
    // Verify descending order
    for (let i = 1; i < years.length; i++) {
      expect(Number(years[i].value)).toBe(Number(years[i - 1].value) - 1)
    }
  })
})