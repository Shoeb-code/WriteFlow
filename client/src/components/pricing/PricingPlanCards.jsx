import { ArrowRight, Check, Clock, Sparkles } from 'lucide-react';
import { PRICING_PLANS, WORDS_PER_PAGE } from '../../utils/constants';
import { PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

export default function PricingPlanCards({
  plans = PRICING_PLANS,
  onSelectPlan,
  selectedPlanId,
}) {
  return (
    <section aria-labelledby="pricing-plans-heading" className="space-y-10">
      <SpatialReveal>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
            Transparent Per-Page Tiers
          </p>
          <h2
            id="pricing-plans-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
          >
            Choose a Plan That Matches Your Requirement
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Select a per-page tier below or calculate your project total interactively.
          </p>
        </div>
      </SpatialReveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
        {plans.map((plan, idx) => {
          const isSelected = selectedPlanId === plan.id;
          const isFeatured = Boolean(plan.recommended);

          return (
            <SpatialReveal key={plan.id} delay={idx * 80}>
              <PerspectiveTiltCard maxTilt={2.5} hoverLift={-3}>
                <div
                  className={`relative flex h-full flex-col justify-between rounded-sm border p-7 transition-colors duration-200 ${
                    isFeatured
                      ? 'border-[#1E3A5F] bg-white shadow-md ring-1 ring-[#1E3A5F]/15'
                      : 'border-[#DFD7CA] bg-white shadow-xs hover:border-slate-400'
                  } ${isSelected ? 'ring-2 ring-[#1E3A5F] ring-offset-2 ring-offset-[#FAF8F5]' : ''}`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-7 inline-flex items-center gap-1 rounded-sm bg-[#1E3A5F] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                      <Sparkles className="h-3 w-3" />
                      {plan.badge}
                    </div>
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-2xl font-semibold text-slate-900">
                          {plan.name}
                        </h3>
                        <p className="mt-1.5 min-h-[40px] text-sm leading-relaxed text-slate-600">
                          {plan.tagline}
                        </p>
                      </div>
                    </div>

                    {/* Price Display */}
                    <div className="mt-6 border-y border-[#EFECE6] py-5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-serif text-4xl font-semibold tracking-tight text-slate-900">
                          ₹{plan.pricePerPage}
                        </span>
                        <span className="text-sm font-medium text-slate-500">per page</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Approx. {WORDS_PER_PAGE} words per page · Rate: ₹{plan.pricePerPage}/page
                      </p>
                    </div>

                    {/* Delivery Indicator */}
                    <div className="mt-4 flex items-center gap-2 rounded-sm bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-slate-700">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                      <span>{plan.turnaroundLabel}</span>
                    </div>

                    {/* Features List */}
                    <ul className="mt-5 space-y-2.5">
                      {(plan.features || []).map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                              isFeatured
                                ? 'bg-[#1E3A5F] text-white'
                                : 'bg-emerald-50 text-emerald-700'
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
                        isFeatured
                          ? 'bg-[#132238] text-white hover:bg-[#1E3A5F]'
                          : isSelected
                            ? 'bg-[#1E3A5F] text-white hover:bg-[#132238]'
                            : 'border border-slate-300 bg-white text-slate-900 hover:bg-[#FAF8F5]'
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
    </section>
  );
}
