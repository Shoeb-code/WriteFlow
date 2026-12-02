import { CheckCircle2 } from 'lucide-react';
import { formatINR, PRICING_PLANS } from '../../utils/constants';

const DEFAULT_TRUST_POINTS = [
  'Clear Per-Page Rates',
  'No Hidden Charges',
  'Admin Confirmed Delivery',
];

export default function PricingHero({ plans = PRICING_PLANS, hero = null }) {
  const eyebrow = hero?.eyebrow || 'Per-Page Plans & Calculator';
  const headline =
    hero?.headline || 'Simple, Transparent Pricing for Every Writing Need.';
  const description =
    hero?.description ||
    'Choose the right writing plan based on your requirements and budget. Our per-page pricing makes it easier to plan your project without complicated pricing structures.';
  const estimateNote =
    hero?.estimateNote ||
    'All estimates include clear admin communication and confirmed delivery timelines before work begins.';
  const samplePages = Number(hero?.samplePagesCount) || 10;
  const trustPoints =
    Array.isArray(hero?.trustPoints) && hero.trustPoints.length > 0
      ? hero.trustPoints.map((t) => t.label || t)
      : DEFAULT_TRUST_POINTS;

  return (
    <section
      aria-labelledby="pricing-hero-heading"
      className="relative overflow-hidden rounded-md border border-[#DFD7CA] bg-[#F3EFE8] px-6 py-12 text-center sm:px-10 sm:py-16 lg:px-16"
    >
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
          {eyebrow}
        </p>

        <h1
          id="pricing-hero-heading"
          className="mt-4 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]"
        >
          {headline}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {description}
        </p>

        {/* Three Trust Highlights */}
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          {trustPoints.map((label) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-sm border border-[#DFD7CA] bg-white px-4 py-2 text-xs font-semibold text-slate-800 sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E3A5F]" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Editorial Quick Plan Comparison Ribbon */}
      <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 border-t border-[#DFD7CA] pt-8 sm:grid-cols-3">
        {plans.slice(0, 3).map((plan) => (
          <div
            key={plan.id}
            className={`rounded-md border px-4 py-3 text-left transition-colors ${
              plan.recommended
                ? 'border-[#1E3A5F] bg-white shadow-xs'
                : 'border-[#DFD7CA] bg-[#FAF8F5]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {plan.name}
              </span>
              {plan.badge && (
                <span className="rounded-sm bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {plan.badge}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="font-serif text-2xl font-semibold text-slate-900">
                ₹{plan.pricePerPage}
              </span>
              <span className="text-xs text-slate-500">/ page</span>
              <span className="ml-auto text-[11px] font-medium text-slate-500">
                {samplePages} pages = {formatINR(samplePages * plan.pricePerPage)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {estimateNote && (
        <p className="mt-5 text-xs text-slate-500">{estimateNote}</p>
      )}
    </section>
  );
}
