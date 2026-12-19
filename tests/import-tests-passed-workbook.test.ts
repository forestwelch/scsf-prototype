import {expect, test} from 'bun:test'
import {utils, write} from 'xlsx'
import {parseWorkbookFile} from '../sanity/tools/importTestsPassed/parse'

test('reads an actual workbook after loading the parser on demand', async () => {
  const workbook = utils.book_new()
  utils.book_append_sheet(workbook, utils.aoa_to_sheet([
    ['Skater', 'Test Name'],
    ['QA Skater', 'Pre-Preliminary Skating Skills **'],
    ['Unfinished row', ''],
  ]))
  const buffer = write(workbook, {type: 'array', bookType: 'xlsx'})
  const {rows, warnings} = await parseWorkbookFile(new File([buffer], 'session.xlsx'))
  expect(rows).toEqual([{
    skaterName: 'QA Skater', testLevel: 'Pre-Preliminary Skating Skills',
    testType: 'moves', distinction: 'distinction', rowNum: 2,
  }])
  expect(warnings).toHaveLength(1)
})
