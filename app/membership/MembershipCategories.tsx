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
    <ul aria-label={categoryListLabel} className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
      {categories.map((category) => (
        <li
          key={category._id}
          id={`membership-category-${category._id}`}
          className="min-w-0 scroll-mt-24"
        >
          <div
            className={`flex h-full flex-col rounded-lg bg-white p-4 shadow-sm sm:p-6 ${
              category.highlight ? 'ring-2 ring-brand-royal-blue' : ''
            }`}
          >
            {category.highlight && (
              <span className="mb-2 w-fit rounded bg-brand-royal-blue/10 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest text-brand-royal-blue">
                {mostCommon}
              </span>
            )}
            <div className="flex w-full min-w-0 items-start justify-between gap-2">
              <h3 className="min-w-0 break-words text-sm font-bold leading-tight text-brand-charcoal sm:text-lg">
                {category.name}
              </h3>
              <span className="min-w-0 break-words text-base font-bold text-brand-bridge-orange sm:text-xl">
                {category.price}
              </span>
            </div>
            <div className="mt-1 flex w-full min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="min-w-0 break-words text-xs text-gray-600">{category.ageGroup}</span>
            </div>
            <ul className="mt-3 space-y-1.5 border-t border-gray-100 pt-3 text-sm text-gray-700">
              {(category.features ?? []).map((feature) => (
                <li key={feature} className="flex min-w-0 items-start gap-2">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-sky-blue"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="min-w-0 break-words">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  )
}
