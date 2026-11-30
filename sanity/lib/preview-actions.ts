'use server'

import {draftMode} from 'next/headers'
import {redirect} from 'next/navigation'

export async function exitVisualPreview() {
  const mode = await draftMode()
  mode.disable()
  redirect('/')
}
