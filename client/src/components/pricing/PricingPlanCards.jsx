import { ArrowRight, Check } from 'lucide-react';
import { PRICING_PLANS, WORDS_PER_PAGE } from '../../utils/constants';

export default function PricingPlanCards({ selectedPlan, onSelectPlan, onPlanCta }) {
  const handleChoose = (plan) => {
    onSelectPlan(plan.id);
    if (onPlanCta) {
      onPlanCta(plan);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
      {PRICING_PLANS.map((plan) => {
        const isSelected = selectedPlan === plan.id;
        const isPopular = Boolean(plan.badge);

        return (
          <article
            key={plan.id}
            className={`relative flex flex-col justify-between rounded-md border bg-white p-6 transition-all duration-200 sm:p-8 ${
              isSelected
                ? 'border-[#1E3A5F] ring-1 ring-[#1E3A5F] shadow-md'
                : isPopular
                  ? 'border-emerald-600/40 shadow-sm hover:border-[#1E3A5F]'
                  : 'border-[#DFD7CA] shadow-xs hover:border-slate-400'
            }`}
          >
            {plan.badge && (
              <span className="absolute -top-3 right-6 inline-flex items-center rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                {plan.badge}
              </span>
            )}

            <div>
              <h3 className="font-serif text-2xl font-semibold text-slate-900">{plan.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{plan.tagline}</p>

              <div className="mt-6 flex items-baseline gap-1.5 border-b border-[#E6DFD3] pb-6">
                <span className="font-serif text-4xl font-semibold tracking-tight text-slate-900">
                  ₹{plan.pricePerPage}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  / page (~{WORDS_PER_PAGE} words)
                </span>
              </div>

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-[#E6DFD3] pt-6">
              <button
                type="button"
                onClick={() => handleChoose(plan)}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 ${
                  isSelected || isPopular
                    ? 'bg-slate-900 text-white hover:bg-[#1E3A5F]'
                    : 'border border-[#CFC5B4] bg-[#FAF8F5] text-slate-900 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {plan.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
