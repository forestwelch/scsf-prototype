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
        <li key={category._id} id={`membership-category-${category._id}`} className="min-w-0">
          <h3 className="break-words text-sm font-bold leading-tight text-brand-charcoal sm:text-lg mb-2">
            {category.name}
          </h3>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 mb-3">
            <span className="min-w-0 break-words text-base font-bold text-brand-bridge-orange sm:text-xl">
              {category.price}
            </span>
            <span className="min-w-0 break-words text-xs text-gray-600">{category.ageGroup}</span>
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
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
        </li>
      ))}
    </ul>
  )
}
