import { Check, Minus, X } from 'lucide-react';

const COMPARISON_ROWS = [
  { feature: 'Per-page pricing', basic: '₹8', standard: '₹12', premium: '₹15' },
  { feature: 'Request submission', basic: true, standard: true, premium: true },
  { feature: 'Status tracking', basic: true, standard: true, premium: true },
  { feature: 'Admin communication', basic: true, standard: true, premium: true },
  { feature: 'Delivery date assignment', basic: true, standard: true, premium: true },
  { feature: 'Standard formatting', basic: true, standard: true, premium: true },
  { feature: 'Enhanced structuring', basic: 'Optional', standard: true, premium: true },
  { feature: 'Priority review', basic: false, standard: true, premium: true },
  { feature: 'Dedicated coordination', basic: false, standard: false, premium: true },
];

function CellValue({ value, highlight = false }) {
  if (typeof value === 'string' && value.startsWith('₹')) {
    return (
      <span className={`text-base font-bold ${highlight ? 'text-blue-700' : 'text-slate-900'}`}>
        {value}
      </span>
    );
  }

  if (value === true) {
    return (
      <span
        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
        aria-label="Included"
      >
        <Check className="h-4 w-4" />
      </span>
    );
  }

  if (value === false) {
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
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
      <Minus className="h-3 w-3" />
      {value}
    </span>
  );
}

export default function PlanComparisonTable() {
  return (
    <section aria-labelledby="comparison-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
          Plan Comparison
        </span>
        <h2
          id="comparison-heading"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          What&apos;s Included in Every Plan?
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Compare core workflow features and support levels side by side.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-6 py-4">Features</th>
                <th className="px-6 py-4 text-center">Basic</th>
                <th className="bg-blue-50/60 px-6 py-4 text-center text-blue-700">
                  Standard
                  <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold normal-case text-emerald-700">
                    Popular
                  </span>
                </th>
                <th className="px-6 py-4 text-center">Premium</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="transition-colors hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-medium text-slate-800">{row.feature}</td>
                  <td className="px-6 py-4 text-center">
                    <CellValue value={row.basic} />
                  </td>
                  <td className="bg-blue-50/30 px-6 py-4 text-center">
                    <CellValue value={row.standard} highlight />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <CellValue value={row.premium} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
