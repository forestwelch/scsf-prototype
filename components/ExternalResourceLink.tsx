import type {ReactNode} from 'react'

export default function ExternalResourceLink({href, children, className, iconClass = 'size-4'}: {
  href?: string
  children: ReactNode
  className: string
  iconClass?: string
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}{' '}
      <svg aria-hidden="true" className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  )
}
