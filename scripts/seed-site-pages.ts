import {createClient} from '@sanity/client'
import {prepareSiteContentBackfill} from '../lib/site-content-backfill'

const apply = process.argv.includes('--apply')
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const token = process.env.SANITY_TOKEN

if (apply && (!projectId || !dataset || !token)) {
  throw new Error('Apply requires an explicit project, dataset, and SANITY_TOKEN.')
}

const client = createClient({
  projectId: projectId || 'xi18pbe1',
  dataset: dataset || 'production',
  token,
  apiVersion: '2026-01-14',
  useCdn: false,
})

async function main() {
  console.log(`${apply ? 'Apply' : 'Preview'} for ${client.config().projectId}/${client.config().dataset}`)
  if (!token) console.log('Published-only preview. An authenticated apply also checks drafts and releases.')
  const plan = await prepareSiteContentBackfill(client, Boolean(token))
  for (const line of [...plan.changes, ...plan.blockers]) console.log(line)
  if (apply) await plan.apply()
  console.log(`${plan.changes.length} documents ${apply ? 'written' : 'would be written'}. Existing values are kept.`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
