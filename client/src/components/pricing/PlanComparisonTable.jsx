import { Check, Minus, X } from 'lucide-react';
import { PRICING_PLANS } from '../../utils/constants';

function CellValue({ value, highlight = false }) {
  if (typeof value === 'string' && value.startsWith('₹')) {
    return (
      <span
        className={`font-serif text-lg font-semibold ${
          highlight ? 'text-[#1E3A5F]' : 'text-slate-900'
        }`}
      >
        {value}
      </span>
    );
  }

  if (value === true || value === 'Included') {
    return (
      <span
        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
        aria-label="Included"
      >
        <Check className="h-4 w-4" />
      </span>
    );
  }

  if (value === false || value === 'Not Included') {
    return (
      <span
        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400"
        aria-label="Not included"
      >
        <X className="h-4 w-4" />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <Minus className="h-3 w-3" />
      {value}
    </span>
  );
}

export default function PlanComparisonTable({ plans = PRICING_PLANS }) {
  const activePlans = Array.isArray(plans) && plans.length > 0 ? plans : PRICING_PLANS;

  const comparisonRows = [
    {
      feature: 'Per-page pricing',
      getValue: (plan) => `₹${plan.pricePerPage}`,
    },
    { feature: 'Request submission', getValue: () => true },
    { feature: 'Status tracking', getValue: () => true },
    { feature: 'Admin communication', getValue: () => true },
    { feature: 'Delivery date assignment', getValue: () => true },
    { feature: 'Standard formatting', getValue: () => true },
    {
      feature: 'Enhanced structuring',
      getValue: (plan) => {
        if (plan.comparison?.enhancedStructuring) {
          return plan.comparison.enhancedStructuring;
        }
        return plan.slug === 'basic' ? 'Optional' : true;
      },
    },
    {
      feature: 'Priority review',
      getValue: (plan) =>
        plan.comparison?.priorityReview !== undefined
          ? plan.comparison.priorityReview
          : plan.slug !== 'basic',
    },
    {
      feature: 'Dedicated coordination',
      getValue: (plan) =>
        plan.comparison?.dedicatedCoordination !== undefined
          ? plan.comparison.dedicatedCoordination
          : plan.slug === 'premium',
    },
  ];

  return (
    <section aria-labelledby="comparison-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
          Plan Comparison
        </p>
        <h2
          id="comparison-heading"
          className="mt-3 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
        >
          What&apos;s Included in Every Plan?
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Compare core workflow features and support levels side by side.
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-[#DFD7CA] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold uppercase tracking-wider text-slate-700">
                <th className="px-6 py-4">Features</th>
                {activePlans.map((plan) => (
                  <th
                    key={plan.id}
                    className={`px-6 py-4 text-center ${
                      plan.recommended ? 'bg-[#EAE3D7] text-[#1E3A5F]' : ''
                    }`}
                  >
                    {plan.name}
                    {plan.recommended && (
                      <span className="ml-1.5 rounded-sm bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold normal-case text-emerald-700">
                        Popular
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-sm">
              {comparisonRows.map((row) => (
                <tr key={row.feature} className="transition-colors hover:bg-[#FAF8F5]">
                  <td className="px-6 py-4 font-medium text-slate-800">{row.feature}</td>
                  {activePlans.map((plan) => (
                    <td
                      key={`${row.feature}-${plan.id}`}
                      className={`px-6 py-4 text-center ${
                        plan.recommended ? 'bg-[#FAF8F5]/80' : ''
                      }`}
                    >
                      <CellValue value={row.getValue(plan)} highlight={Boolean(plan.recommended)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
