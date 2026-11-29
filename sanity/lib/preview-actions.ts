'use server'

import {draftMode} from 'next/headers'

export async function exitVisualPreview() {
  (await draftMode()).disable()
}
