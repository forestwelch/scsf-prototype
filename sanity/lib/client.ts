import { createClient } from 'next-sanity'

import {editSourceFilter} from './edit-source-filter'
import { apiVersion, dataset, projectId } from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
  stega: {studioUrl: '/studio', filter: editSourceFilter},
})
