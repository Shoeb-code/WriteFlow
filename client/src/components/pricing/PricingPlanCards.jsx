import { Check, Clock, Sparkles } from 'lucide-react';
import { PRICING_PLANS, WORDS_PER_PAGE } from '../../utils/constants';

export default function PricingPlanCards({ selectedPlan, onSelectPlan }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {PRICING_PLANS.map((plan) => {
        const isSelected = selectedPlan === plan.id;

        return (
          <button
            key={plan.id}
            type="button"
            onClick={() => onSelectPlan(plan.id)}
            className={`relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all ${
              isSelected
                ? 'border-blue-600 bg-white ring-2 ring-blue-600/20 shadow-md'
                : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            {plan.recommended && (
              <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-0.5 text-[11px] font-semibold text-white shadow-xs">
                <Sparkles className="h-3 w-3" />
                Most Popular
              </span>
            )}

            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{plan.tagline}</p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-1.5 border-b border-slate-100 pb-5">
                <span className="text-3xl font-bold tracking-tight text-slate-900">
                  ${plan.pricePerPage}
                </span>
                <span className="text-sm text-slate-500">/ page ({WORDS_PER_PAGE} words)</span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-700">
                <Clock className="h-3.5 w-3.5" />
                <span>{plan.turnaroundLabel}</span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <span
                className={`block w-full rounded-lg py-2 text-center text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isSelected ? 'Selected Plan' : `Select ${plan.name}`}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
