import { Check, Minus, X } from 'lucide-react';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, SpatialReveal } from '../motion/SpatialPrimitives';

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
    <span className="inline-flex items-center gap-1 rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      <Minus className="h-3 w-3" />
      {value}
    </span>
  );
}

export default function PlanComparisonTable({ plans = [] }) {
  if (!Array.isArray(plans) || plans.length === 0) {
    return null;
  }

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
    <section aria-labelledby="comparison-heading" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        {/* Editorial Visual Introduction to Included Value */}
        <SpatialReveal>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                What&apos;s Included
              </p>
              <h2
                id="comparison-heading"
                className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                What&apos;s Included in Every Plan?
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Every tier includes organized request intake, formatting discipline, and direct
                coordination—scaling support depth with your project.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <ParallaxFrame
                src={STUDIO_MEDIA.labPractical}
                alt="Organized laboratory practical notebook and plotted optical graphs"
                className="rounded-sm"
                imgClassName="aspect-[4/3] w-full object-cover"
                parallaxOffset={14}
              />
              <ParallaxFrame
                src={STUDIO_MEDIA.article}
                alt="Structured editorial writing workflow beside notebook and studio mug"
                className="rounded-sm lg:mt-6"
                imgClassName="aspect-[4/3] w-full object-cover"
                parallaxOffset={18}
              />
            </div>
          </div>
        </SpatialReveal>

        {/* Side-by-Side Comparison Matrix */}
        <SpatialReveal delay={60}>
          <div className="overflow-hidden rounded-sm border border-[#DFD7CA] bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold uppercase tracking-wider text-slate-700">
                    <th className="px-6 py-4">Features</th>
                    {plans.map((plan) => (
                      <th
                        key={plan.id}
                        className={`px-6 py-4 text-center ${
                          plan.recommended ? 'bg-[#EAE3D7] text-[#1E3A5F]' : ''
                        }`}
                      >
                        {plan.name}
                        {plan.badge && (
                          <span className="ml-1.5 rounded-sm bg-[#1E3A5F] px-2 py-0.5 text-[10px] font-semibold normal-case text-white">
                            {plan.badge}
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
                      {plans.map((plan) => (
                        <td
                          key={`${row.feature}-${plan.id}`}
                          className={`px-6 py-4 text-center ${
                            plan.recommended ? 'bg-[#FAF8F5]/70' : ''
                          }`}
                        >
                          <CellValue value={row.getValue(plan)} highlight={plan.recommended} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </SpatialReveal>
      </div>
    </section>
  );
}
