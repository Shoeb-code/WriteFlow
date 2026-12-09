import { CheckCircle2 } from 'lucide-react';
import { formatINR, PRICING_PLANS } from '../../utils/constants';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, SpatialReveal } from '../motion/SpatialPrimitives';

const DEFAULT_TRUST_POINTS = [
  'Clear Per-Page Rates',
  'No Hidden Charges',
  'Admin Confirmed Delivery',
];

export default function PricingHero({ plans = PRICING_PLANS, hero = null }) {
  const eyebrow = hero?.eyebrow || 'Per-Page Plans & Calculator';
  const headline = hero?.headline || 'Simple, Transparent Pricing for Every Writing Need.';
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
      className="relative overflow-hidden rounded-sm border border-[#DFD7CA] bg-[#F3EFE8] p-6 sm:p-10 lg:p-12"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <SpatialReveal className="lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            {eyebrow}
          </p>

          <h1
            id="pricing-hero-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]"
          >
            {headline}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            {description}
          </p>

          <ul className="mt-7 flex flex-wrap items-center gap-2.5">
            {trustPoints.map((label) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-sm border border-[#DFD7CA] bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </SpatialReveal>

        <SpatialReveal delay={80} className="lg:col-span-5">
          <ParallaxFrame
            src={STUDIO_MEDIA.business}
            alt="Bound editorial report sheets and printed financial briefs on studio desk"
            className="rounded-sm shadow-[0_20px_50px_-24px_rgba(15,23,42,0.2)]"
            imgClassName="aspect-[4/3] w-full object-cover"
            loading="eager"
          />
        </SpatialReveal>
      </div>

      {/* Editorial Quick Plan Comparison Ribbon */}
      <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[#DFD7CA] pt-8 sm:grid-cols-3">
        {plans.slice(0, 3).map((plan) => (
          <div
            key={plan.id}
            className={`rounded-sm border px-4 py-3.5 text-left transition-colors ${
              plan.recommended
                ? 'border-[#1E3A5F] bg-white shadow-xs'
                : 'border-[#DFD7CA] bg-[#FAF8F5]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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

      {estimateNote && <p className="mt-5 text-xs text-slate-500">{estimateNote}</p>}
    </section>
  );
}
