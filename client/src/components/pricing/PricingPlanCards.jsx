import { Check } from 'lucide-react';
import { PRICING_PLANS, WORDS_PER_PAGE } from '../../utils/constants';

export default function PricingPlanCards({ selectedPlan, onSelectPlan, onPlanCta }) {
  const handleChoose = (planId) => {
    onSelectPlan(planId);
    if (onPlanCta) {
      onPlanCta(planId);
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
            className={`relative flex flex-col justify-between rounded-2xl border bg-white p-6 transition-all duration-200 sm:p-8 ${
              isSelected
                ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-lg shadow-blue-900/5'
                : isPopular
                  ? 'border-emerald-300 shadow-md shadow-slate-900/5 hover:-translate-y-0.5 hover:border-blue-400'
                  : 'border-slate-200/90 shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md'
            }`}
          >
            {plan.badge && (
              <span className="absolute -top-3.5 right-6 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 shadow-xs">
                {plan.badge}
              </span>
            )}

            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{plan.tagline}</p>
                </div>
              </div>

              <div className="mt-6 flex items-baseline gap-1.5 border-b border-slate-100 pb-6">
                <span className="text-4xl font-bold tracking-tight text-slate-900">
                  ₹{plan.pricePerPage}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  / page (~{WORDS_PER_PAGE} words)
                </span>
              </div>

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <button
                type="button"
                onClick={() => handleChoose(plan.id)}
                className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                    : isPopular
                      ? 'bg-slate-900 text-white hover:bg-blue-600'
                      : 'border border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-600 hover:bg-blue-600 hover:text-white'
                }`}
              >
                {isSelected ? `${plan.name} Selected` : plan.ctaLabel}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
