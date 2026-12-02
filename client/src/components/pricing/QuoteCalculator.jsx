import { ArrowRight, Calendar, FileText, Layers, Minus, Plus, ShieldCheck } from 'lucide-react';
import {
  calculateQuote,
  CATEGORY_MULTIPLIERS,
  formatINR,
  WORDS_PER_PAGE,
  WRITING_CATEGORIES,
} from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';
import Button from '../common/Button';

const PAGE_PRESETS = [1, 3, 5, 10, 20];

function getDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export default function QuoteCalculator({
  pricingPlan,
  onPlanChange,
  category,
  onCategoryChange,
  pages,
  onPagesChange,
  preferredDeliveryDate,
  onDateChange,
  onProceed,
  proceedLabel = 'Proceed to Writing Request',
}) {
  const minDate = getDateOffset(1);
  const quote = calculateQuote({
    pricingPlan,
    pages,
    category,
    preferredDeliveryDate,
  });

  const handlePageInput = (value) => {
    const parsed = parseInt(value, 10);
    if (Number.isNaN(parsed)) {
      onPagesChange(1);
      return;
    }
    onPagesChange(Math.max(1, Math.min(2000, parsed)));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left Configurator Controls */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Configure Your Writing Scope</h3>
          <p className="mt-1 text-sm text-slate-500">
            Customize your category, page count, target delivery date, and service tier to get an
            instant transparent estimate.
          </p>
        </div>

        {/* Writing Category */}
        <div className="space-y-2">
          <label htmlFor="quote-category" className="block text-sm font-medium text-slate-700">
            Writing Category
          </label>
          <select
            id="quote-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            {WRITING_CATEGORIES.map((cat) => {
              const mult = CATEGORY_MULTIPLIERS[cat] || 1.0;
              return (
                <option key={cat} value={cat}>
                  {cat} {mult > 1 ? `(+${Math.round((mult - 1) * 100)}% specialist rate)` : '(Standard rate)'}
                </option>
              );
            })}
          </select>
        </div>

        {/* Pages Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="quote-pages" className="text-sm font-medium text-slate-700">
              Number of Pages
            </label>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              ~{quote.wordCount.toLocaleString()} words ({WORDS_PER_PAGE} words/page)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => handlePageInput(quote.pages - 1)}
                disabled={quote.pages <= 1}
                className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Decrease pages"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="quote-pages"
                type="number"
                min={1}
                max={2000}
                value={pages}
                onChange={(e) => handlePageInput(e.target.value)}
                className="w-20 border-x border-slate-200 py-2 text-center text-sm font-semibold text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handlePageInput(quote.pages + 1)}
                className="p-2.5 text-slate-600 hover:bg-slate-50"
                aria-label="Increase pages"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PAGE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onPagesChange(preset)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    quote.pages === preset
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {preset} {preset === 1 ? 'page' : 'pages'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preferred Delivery Date */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="quote-date" className="text-sm font-medium text-slate-700">
              Preferred Delivery Date
            </label>
            <span className="text-xs font-medium text-slate-500">{quote.urgencyLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="quote-date"
                type="date"
                min={minDate}
                value={preferredDeliveryDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: '2 days', days: 2 },
                { label: '4 days', days: 4 },
                { label: '7 days', days: 7 },
                { label: '14 days', days: 14 },
              ].map((opt) => {
                const target = getDateOffset(opt.days);
                const active = preferredDeliveryDate === target;
                return (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => onDateChange(target)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Plan Quick Switcher */}
        <div className="space-y-2 border-t border-slate-100 pt-5">
          <span className="block text-sm font-medium text-slate-700">Selected Pricing Tier</span>
          <div className="grid grid-cols-3 gap-2">
            {['Standard', 'Professional', 'Executive'].map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => onPlanChange(tier)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  pricingPlan === tier
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Live Summary Card */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Instant Estimate
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-200">
              {quote.plan.name} Plan
            </span>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between text-slate-300">
              <dt className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-400" />
                Category
              </dt>
              <dd className="font-medium text-white">{category}</dd>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <dt className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-slate-400" />
                Length
              </dt>
              <dd className="font-medium text-white">
                {quote.pages} {quote.pages === 1 ? 'page' : 'pages'} (~
                {quote.wordCount.toLocaleString()} w)
              </dd>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <dt className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                Target Date
              </dt>
              <dd className="font-medium text-white">
                {preferredDeliveryDate ? formatDate(preferredDeliveryDate) : 'Not selected'}
              </dd>
            </div>
          </dl>

          <div className="mt-6 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>
                Base ({quote.pages} × ₹{quote.plan.pricePerPage}/page)
              </span>
              <span className="text-slate-200">{formatINR(quote.basePrice)}</span>
            </div>

            {quote.categoryAddon > 0 && (
              <div className="flex justify-between">
                <span>Specialist category ({category})</span>
                <span className="text-slate-200">+{formatINR(quote.categoryAddon)}</span>
              </div>
            )}

            {quote.rushFee > 0 && (
              <div className="flex justify-between text-amber-300">
                <span>{quote.urgencyLabel}</span>
                <span>+{formatINR(quote.rushFee)}</span>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-baseline justify-between border-t border-slate-800 pt-4">
            <span className="text-sm font-medium text-slate-300">Estimated Total (INR)</span>
            <span className="text-3xl font-bold tracking-tight text-white">
              {formatINR(quote.total)}
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Button onClick={() => onProceed(quote)} className="w-full py-3" size="lg">
            {proceedLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Final delivery date & scope confirmed by editorial review
          </p>
        </div>
      </div>
    </div>
  );
}
