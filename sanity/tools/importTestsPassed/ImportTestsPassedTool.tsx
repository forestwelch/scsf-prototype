import {Badge, Box, Button, Card, Checkbox, Container, Dialog, Flex, Select, Stack, Text} from '@sanity/ui'
import {useRef, useState} from 'react'
import {useClient} from 'sanity'
import {type Distinction, type ParsedRow, parseWorkbookFile, type TestType} from './parse'
import {formatBatchDate, getMonthOptions, getYearOptions} from './batch-date'

const testTypes = [
  {value: 'moves', title: 'Skating Skills'},
  {value: 'freeskate', title: 'Singles'},
  {value: 'dance', title: 'Dance'},
] satisfies Option<TestType>[]

const distinctions: Record<Distinction, string> = {
  none: '—', honors: 'Honors (*)', distinction: 'Distinction (**)',
}

type Option<Value extends string = string> = {value: Value; title: string}
type Row = ParsedRow & {key: string; include: boolean}
type Result = {status: 'sending'} | {status: 'failed'; message: string} | {status: 'done'; count: number; sessionDate: string}
type Sheet = {name: string; rows: Row[]; remarks: string[]; error?: string; loading?: boolean}

const headings = ['Include', 'Row', 'Skater', 'Test', 'Type', 'Distinction']
const plural = (count: number) => count === 1 ? 'test' : 'tests'
const problem = (error: unknown) => error instanceof Error ? error.message : String(error)
const slugPart = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const cellStyle: React.CSSProperties = {
  textAlign: 'left', padding: '10px 16px', borderBottom: '1px solid var(--card-border-color)', whiteSpace: 'nowrap',
}
const headerStyle = {...cellStyle, paddingTop: 12, paddingBottom: 12}

function Options({label, value, options, onSelect, disabled, placeholder}: {
  label: string; value: string; options: Option[]; onSelect: (value: string) => void;
  disabled: boolean; placeholder?: boolean;
}) {
  return (
    <Select value={value} aria-label={label} fontSize={1} disabled={disabled}
      onChange={(event) => onSelect(event.currentTarget.value)}>
      {placeholder && <option value="">—</option>}
      {options.map(({value, title}) => <option key={value} value={value}>{title}</option>)}
    </Select>
  )
}

export default function ImportTestsPassedTool() {
  const client = useClient({apiVersion: '2024-01-01'})
  const input = useRef<HTMLInputElement>(null)
  const selection = useRef(0)
  const [sheet, setSheet] = useState<Sheet>()
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')
  const [result, setResult] = useState<Result>()
  const [expanded, setExpanded] = useState(false)
  const importing = result?.status === 'sending'
  const rows = sheet?.rows ?? []
  const included = rows.filter((row) => row.include)
  const date = formatBatchDate(month, year)
  const canImport = included.length > 0 && month !== '' && year !== '' && !importing

  async function selectFile(file?: File) {
    if (!file) return
    const turn = ++selection.current
    setResult(undefined)
    setSheet({name: file.name, rows: [], remarks: [], loading: true})
    try {
      const {rows, warnings} = await parseWorkbookFile(file)
      if (selection.current !== turn) return
      setSheet({
        name: file.name, remarks: rows.length ? warnings : [],
        rows: rows.map((row, index) => ({...row, include: true, key: `${index}-${row.skaterName}-${row.testLevel}`})),
        error: rows.length ? undefined : warnings[0] || 'No rows found in this file.',
      })
    } catch (error) {
      if (selection.current === turn) setSheet({name: file.name, rows: [], remarks: [], error: problem(error)})
    }
  }

  function updateRow(key: string, patch: Partial<Row>) {
    setSheet((current) => current && {...current, rows: current.rows.map((row) => row.key === key ? {...row, ...patch} : row)})
  }

  function reset() {
    selection.current++
    setSheet(undefined)
    setResult(undefined)
    if (input.current) input.current.value = ''
  }

  async function importRows() {
    if (!canImport) return
    setResult({status: 'sending'})
    try {
      const ids = new Map<string, number>()
      const documents = included.map(({skaterName, testLevel, testType, distinction}) => {
        const base = `import-${date}-${slugPart(skaterName)}-${slugPart(testLevel)}-${testType}`
        const occurrence = ids.get(base) ?? 0
        ids.set(base, occurrence + 1)
        return {
          _type: 'testPassed', _id: `${base}-${occurrence}`, skaterName, testLevel, testType, distinction,
          passedDate: date, uploadedAt: new Date().toISOString(),
        }
      })
      for (let offset = 0; offset < documents.length; offset += 100) {
        const transaction = client.transaction()
        for (const record of documents.slice(offset, offset + 100)) transaction.createOrReplace(record)
        await transaction.commit()
      }
      setResult({status: 'done', count: documents.length, sessionDate: date})
    } catch (error) {
      setResult({status: 'failed', message: problem(error)})
    }
  }

  const form = (
    <Stack space={5}>
      <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
        <Text size={1} muted>
          Choose the spreadsheet with a Skater and Test Name column. Review the rows, set the session date, and import.
          A trailing * marks Honors and ** marks Distinction.
        </Text>
        <Flex gap={2}>
          <Button mode="ghost" text={expanded ? 'Standard view' : 'Full workspace'}
            onClick={() => setExpanded(!expanded)} disabled={importing} />
          <Button mode="ghost" text="Back to Tests Passed"
            onClick={() => { (window.top ?? window).location.href = '/studio/structure/pages;menu-tests;link-tests-passed' }} />
        </Flex>
      </Flex>

      <Card padding={4} radius={2} shadow={1}>
        <Stack space={4}>
          <Flex gap={3} align="center" wrap="wrap">
            <Button text="Choose spreadsheet" mode="ghost" onClick={() => input.current?.click()} disabled={importing} />
            <Text size={1} muted>{sheet ? `Selected: ${sheet.name}` : 'No spreadsheet selected.'}</Text>
          </Flex>
          {sheet?.loading && <Text size={1} role="status">Reading spreadsheet…</Text>}
          {sheet?.error && <Card padding={3} tone="critical" role="alert"><Text size={1}>{sheet.error}</Text></Card>}
          {!!sheet?.remarks.length && (
            <Card padding={3} radius={2} tone="caution">
              <Stack space={2}>{sheet.remarks.map((remark, index) => <Text size={1} key={index}>{remark}</Text>)}</Stack>
            </Card>
          )}
        </Stack>
      </Card>

      {rows.length > 0 && (
        <>
          <Card padding={4} radius={2} shadow={1}>
            <Flex align="center" gap={4}>
              <Stack space={3} flex={1}>
                <Text size={1} weight="semibold">Month and year passed for this batch</Text>
                <Flex gap={3}>
                  {[
                    {label: 'Month', value: month, options: getMonthOptions(), onSelect: setMonth},
                    {label: 'Year', value: year, options: getYearOptions(), onSelect: setYear},
                  ].map(({label, ...props}) => (
                    <Stack key={label} space={1} flex={1}>
                      <Text size={1} weight="medium">{label}</Text>
                      <Options label={label} {...props} disabled={importing} placeholder />
                    </Stack>
                  ))}
                </Flex>
              </Stack>
              <Badge tone="primary">{included.length} of {rows.length} rows selected</Badge>
            </Flex>
          </Card>

          <Card radius={2} shadow={1} overflow="auto">
            <Box as="table" style={{width: '100%', borderCollapse: 'collapse'}}>
              <thead>
                <tr>{headings.map((label) => <th scope="col" key={label} style={headerStyle}>{label}</th>)}</tr>
              </thead>
              <tbody>{rows.map((row) => (
                <tr key={row.key} style={{opacity: row.include ? 1 : 0.4}}>
                  <td style={cellStyle}>
                    <Checkbox aria-label={`Include row ${row.rowNum}`} checked={row.include} disabled={importing}
                      onChange={() => updateRow(row.key, {include: !row.include})} />
                  </td>
                  <td style={cellStyle}><Text size={1} muted>{row.rowNum}</Text></td>
                  <td style={cellStyle}><Text size={1}>{row.skaterName}</Text></td>
                  <td style={cellStyle}><Text size={1}>{row.testLevel}</Text></td>
                  <td style={cellStyle}>
                    <Options label={`Test type for row ${row.rowNum}`} value={row.testType}
                      options={testTypes} disabled={importing}
                      onSelect={(value) => {
                        const option = testTypes.find(({value: choice}) => choice === value)
                        if (option) updateRow(row.key, {testType: option.value})
                      }} />
                  </td>
                  <td style={cellStyle}><Text size={1}>{distinctions[row.distinction]}</Text></td>
                </tr>
              ))}</tbody>
            </Box>
          </Card>

          <Flex gap={3} align="center" paddingY={1}>
            <Button text={importing ? 'Importing…' : `Import ${included.length} ${plural(included.length)}`}
              tone="positive" disabled={!canImport} onClick={importRows} />
            <Button text="Start over" mode="ghost" onClick={reset} disabled={importing} />
            {(!month || !year) && <Text size={1} muted>Select month and year above to enable import.</Text>}
          </Flex>
          {result?.status === 'failed' && (
            <Card padding={4} tone="critical" role="alert"><Text size={1}>Import failed. {result.message}</Text></Card>
          )}
          {result?.status === 'done' && (
            <Card padding={4} tone="positive" role="status">
              <Text size={1}>Imported {result.count} {plural(result.count)} dated {result.sessionDate}. Importing the same file again updates those records.</Text>
            </Card>
          )}
        </>
      )}
    </Stack>
  )

  return (
    <>
      <input ref={input} type="file" accept=".xlsx,.xls" hidden disabled={importing}
        onChange={(event) => void selectFile(event.currentTarget.files?.[0])} />
      {expanded ? (
        <Dialog id="import-tests-passed-workspace" header="Import Tests Passed" onClose={() => setExpanded(false)} width={4}>
          <Box padding={5} paddingBottom={6}>{form}</Box>
        </Dialog>
      ) : (
        <Card height="fill" overflow="auto">
          <Container width={3} padding={5} paddingBottom={6}>
            <Stack space={4}><Text size={3} weight="bold">Import Tests Passed</Text>{form}</Stack>
          </Container>
        </Card>
      )}
    </>
  )
}
