import { ArrowRight, Check, Clock } from 'lucide-react';
import { WORDS_PER_PAGE } from '../../utils/constants';
import { PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';
import { PlanTierSpecimen } from './PricingVisuals3D';

function resolvePlanVariant(plan, idx) {
  const key = String(plan.slug || plan.name || '').toLowerCase();
  if (plan.recommended || key.includes('standard')) return 'standard';
  if (key.includes('premium') || idx === 2) return 'premium';
  return 'basic';
}

export default function PricingPlanCards({
  plans = [],
  onSelectPlan,
  selectedPlanId,
}) {
  if (!Array.isArray(plans) || plans.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="pricing-plans-heading" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD3] pb-8 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                Service Tiers
              </p>
              <h2
                id="pricing-plans-heading"
                className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                Three Tiers. One Studio Standard.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-slate-600">
              Compare Basic, Standard, and Premium options configured directly in WriteFlow.
            </p>
          </div>
        </SpatialReveal>

        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan, idx) => {
            const variant = resolvePlanVariant(plan, idx);
            const isSelected = selectedPlanId === plan.id;
            const isStandard = variant === 'standard';
            const isPremium = variant === 'premium';

            return (
              <SpatialReveal key={plan.id} delay={idx * 80} className="h-full">
                <PerspectiveTiltCard maxTilt={2.2} hoverLift={-4} className="h-full">
                  <div
                    className={`relative flex h-full flex-col justify-between rounded-sm border p-6 transition-all duration-300 sm:p-7 ${
                      isStandard
                        ? 'border-[#1E3A5F] bg-white shadow-[0_28px_60px_-28px_rgba(15,23,42,0.22)] ring-1 ring-[#1E3A5F]/15 lg:-my-2'
                        : isPremium
                          ? 'border-[#C8BEAC] bg-[#FAF8F5] shadow-[0_20px_48px_-26px_rgba(15,23,42,0.16)] hover:border-[#9E9382]'
                          : 'border-[#DFD7CA] bg-white shadow-[0_14px_34px_-22px_rgba(15,23,42,0.12)] hover:border-slate-400'
                    } ${isSelected ? 'ring-2 ring-[#1E3A5F] ring-offset-2 ring-offset-white' : ''}`}
                  >
                    {/* Top Tier Hairline Rule */}
                    {isStandard && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[3px] bg-[#1E3A5F]"
                      />
                    )}

                    <div>
                      {/* 3D Dimensional Tier Artwork */}
                      <PlanTierSpecimen variant={variant} />

                      {/* Header & Badge */}
                      <div className="mt-5 flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
                            {String(idx + 1).padStart(2, '0')} · Tier
                          </span>
                          <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-900">
                            {plan.name}
                          </h3>
                        </div>

                        {plan.badge && (
                          <span className="rounded-sm border border-[#1E3A5F]/20 bg-[#1E3A5F] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                            {plan.badge}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 min-h-[42px] text-sm leading-relaxed text-slate-600">
                        {plan.tagline || plan.description}
                      </p>

                      {/* Prominent Dynamic Per-Page Price */}
                      <div className="mt-5 border-y border-[#E6DFD3] py-5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-serif text-5xl font-semibold tracking-tight text-slate-900">
                            ₹{plan.pricePerPage}
                          </span>
                          <span className="text-sm font-medium text-slate-500">/ page</span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-500">
                          Approx. {WORDS_PER_PAGE} words per page
                        </p>
                      </div>

                      {/* Turnaround Cue */}
                      <div
                        className={`mt-4 flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium ${
                          isPremium
                            ? 'bg-white text-slate-800 border border-[#DFD7CA]'
                            : 'bg-[#FAF8F5] text-slate-700'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                        <span>{plan.turnaroundLabel}</span>
                      </div>

                      {/* Included Features */}
                      <ul className="mt-5 space-y-2.5">
                        {(plan.features || []).map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                isStandard
                                  ? 'bg-[#1E3A5F] text-white'
                                  : isPremium
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-[#F3EFE8] text-[#1E3A5F]'
                              }`}
                            >
                              <Check className="h-2.5 w-2.5" />
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={() => onSelectPlan(plan)}
                        className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold transition-colors ${
                          isStandard
                            ? 'bg-[#1E3A5F] text-white hover:bg-[#132238]'
                            : isPremium
                              ? 'bg-slate-900 text-white hover:bg-[#1E3A5F]'
                              : 'border border-[#CFC5B4] bg-white text-slate-900 hover:border-slate-900 hover:bg-[#FAF8F5]'
                        }`}
                      >
                        {plan.ctaLabel || `Choose ${plan.name}`}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </PerspectiveTiltCard>
              </SpatialReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
