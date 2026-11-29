import type {MembershipCategory} from '@/lib/sanity.queries'

interface MembershipCategoriesProps {
  categories: MembershipCategory[]
  mostCommon?: string
  categoryListLabel?: string
  noCategories?: string
  addCategories?: string
}

export default function MembershipCategories({
  categories,
  mostCommon,
  categoryListLabel,
  noCategories,
  addCategories,
}: MembershipCategoriesProps) {
  if (categories.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
        {noCategories} {addCategories} <strong>{categoryListLabel}</strong>.
      </div>
    )
  }

  return (
    <ul aria-label={categoryListLabel} className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {categories.map((category) => (
        <li key={category._id} className="min-w-0">
          <details
            id={`membership-category-${category._id}`}
            className={`group flex h-full scroll-mt-24 flex-col rounded-lg bg-white p-4 shadow-sm sm:p-6 ${
              category.highlight ? 'ring-2 ring-brand-royal-blue' : ''
            }`}
          >
            <summary className="flex w-full cursor-pointer list-none flex-col gap-1 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-royal-blue [&::-webkit-details-marker]:hidden">
              {category.highlight && (
                <span className="mb-1 w-fit rounded bg-brand-royal-blue/10 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest text-brand-royal-blue">
                  {mostCommon}
                </span>
              )}
              <span className="flex w-full items-start justify-between gap-2">
                <h3 className="break-words text-sm font-bold leading-tight text-brand-charcoal sm:text-lg">
                  {category.name}
                </h3>
                <span className="shrink-0 text-base font-bold text-brand-bridge-orange sm:text-xl">
                  {category.price}
                </span>
              </span>
              <span className="flex w-full items-center justify-between gap-2">
                <span className="break-words text-xs text-gray-600">{category.ageGroup}</span>
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-brand-royal-blue transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </summary>
            <ul className="mt-3 space-y-1.5 border-t border-gray-100 pt-3 text-sm text-gray-700">
              {(category.features ?? []).map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-sky-blue"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
          </details>
        </li>
      ))}
    </ul>
  )
}
