'use client'

import {useState} from 'react'

export default function PdfPreview({url, title, label}: {url: string; title: string; label?: string}) {
  const [open, setOpen] = useState(false)

  // A hidden iframe still fetches the file and can trigger a browser download.
  return (
    <details onToggle={event => setOpen(event.currentTarget.open)}>
      <summary className="w-fit cursor-pointer text-sm font-semibold text-brand-royal-blue hover:underline">
        {label}<span className="sr-only">: {title}</span>
      </summary>
      {open && (
        <iframe title={title} src={url} className="mt-2 w-full h-[75vh] min-h-[32rem] rounded-lg border border-gray-200" />
      )}
    </details>
  )
}
