export function getMonthOptions(): { value: string; title: string }[] {
  return [
    { value: '01', title: 'January' },
    { value: '02', title: 'February' },
    { value: '03', title: 'March' },
    { value: '04', title: 'April' },
    { value: '05', title: 'May' },
    { value: '06', title: 'June' },
    { value: '07', title: 'July' },
    { value: '08', title: 'August' },
    { value: '09', title: 'September' },
    { value: '10', title: 'October' },
    { value: '11', title: 'November' },
    { value: '12', title: 'December' },
  ]
}

export function getYearOptions(): { value: string; title: string }[] {
  const currentYear = new Date().getFullYear()
  const options: { value: string; title: string }[] = []
  for (let year = currentYear; year >= 1900; year--) {
    options.push({ value: String(year), title: String(year) })
  }
  return options
}

export function formatBatchDate(month: string, year: string): string {
  return `${year}-${month}`
}

export function parseBatchDate(batchDate: string): { month: string; year: string } | null {
  const match = batchDate.match(/^(\d{4})-(\d{2})$/)
  if (!match) return null
  return { year: match[1], month: match[2] }
}