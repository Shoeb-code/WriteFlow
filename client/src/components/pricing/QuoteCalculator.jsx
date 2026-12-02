import { ArrowRight, Calculator, CalendarClock, Check, FileText, Info } from 'lucide-react';
import {
  calculateQuote,
  formatINR,
  PRICING_PLANS,
  WORDS_PER_PAGE,
} from '../../utils/constants';

export default function QuoteCalculator({
  plans = PRICING_PLANS,
  timeline = null,
  pricingInformation = null,
  selectedPlanId,
  onSelectPlan,
  pages,
  onChangePages,
  onProceed,
}) {
  const quote = calculateQuote({
    pricingPlan: selectedPlanId,
    pages,
    plans,
    timeline,
  });

  const handlePagesInput = (rawValue) => {
    if (rawValue === '') {
      onChangePages('');
      return;
    }
    const parsed = parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) return;
    onChangePages(Math.max(1, Math.min(2000, parsed)));
  };

  const handleSliderChange = (e) => {
    onChangePages(Math.max(1, Number(e.target.value) || 1));
  };

  const displayPages = quote.pages;
  const sliderMax = Math.max(100, displayPages);

  return (
    <section
      id="pricing-calculator"
      aria-labelledby="calculator-heading"
      className="overflow-hidden rounded-md border border-[#DFD7CA] bg-white shadow-xs"
    >
      {/* Header Banner */}
      <div className="border-b border-[#E6DFD3] bg-[#F3EFE8] px-6 py-6 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#7A6A56]">
              <Calculator className="h-4 w-4" />
              Interactive Estimator
            </div>
            <h2
              id="calculator-heading"
              className="mt-1.5 font-serif text-2xl font-semibold text-slate-900 sm:text-3xl"
            >
              Interactive Page Pricing Calculator
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            {pricingInformation?.calculatorHelperText ||
              `All page counts map to ~${WORDS_PER_PAGE} words per page. Select a plan and enter your page count to see an instant estimate.`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#EFECE6] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left Controls */}
        <div className="space-y-8 p-6 sm:p-8 lg:col-span-7">
          {/* 1. Plan Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800">
              1. Select Your Pricing Plan
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {plans.map((plan) => {
                const active = quote.plan.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className={`flex cursor-pointer flex-col justify-between rounded-md border p-4 text-left transition-all ${
                      active
                        ? 'border-[#1E3A5F] bg-[#F3EFE8] ring-1 ring-[#1E3A5F]'
                        : 'border-[#DFD7CA] bg-white hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-base font-semibold text-slate-900">
                        {plan.name}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          active
                            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                            : 'border-slate-300 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-xl font-semibold text-slate-900">
                      ₹{plan.pricePerPage}
                      <span className="font-sans text-xs font-normal text-slate-500"> / page</span>
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Page Count Input + Slider */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="calc-page-count" className="text-sm font-semibold text-slate-800">
                2. Enter Number of Pages
              </label>
              <span className="rounded-sm bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-slate-600">
                ~{quote.wordCount.toLocaleString('en-IN')} words ({WORDS_PER_PAGE} words/page)
              </span>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-44">
                <input
                  id="calc-page-count"
                  type="number"
                  min={1}
                  max={2000}
                  value={pages}
                  onChange={(e) => handlePagesInput(e.target.value)}
                  onBlur={() => {
                    if (pages === '' || Number(pages) < 1) onChangePages(1);
                  }}
                  aria-label="Number of pages"
                  className="w-full rounded-md border border-[#CFC5B4] bg-white px-4 py-2.5 pr-16 text-base font-semibold text-slate-900 focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  pages
                </span>
              </div>

              <div className="flex-1 space-y-1.5">
                <input
                  type="range"
                  min={1}
                  max={sliderMax}
                  value={displayPages}
                  onChange={handleSliderChange}
                  aria-label="Pages slider"
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#E6DFD3] accent-[#1E3A5F]"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>1 page</span>
                  <span>25 pages</span>
                  <span>50 pages</span>
                  <span>100+ pages</span>
                </div>
              </div>
            </div>

            {/* Quick Page Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Quick presets:</span>
              {[5, 10, 15, 25, 40].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangePages(preset)}
                  className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                    displayPages === preset
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : 'border-[#DFD7CA] bg-[#FAF8F5] text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {preset} pages
                </button>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-md border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">
                {pricingInformation?.estimateNoticeTitle || 'Estimate Notice'}:
              </span>{' '}
              {pricingInformation?.estimateNoticeBody ||
                'The displayed calculator amount is an estimate. Final pricing and delivery timeline are confirmed by the admin based on your specific requirements.'}
            </p>
          </div>
        </div>

        {/* Right Live Output Panel */}
        <div className="flex flex-col justify-between bg-[#132238] p-6 text-white sm:p-8 lg:col-span-5">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C7B8A1]">
                  Live Estimate Summary
                </p>
                <p className="mt-1 font-serif text-lg font-medium text-white">
                  {quote.plan.name} Plan
                </p>
              </div>
              <span className="rounded-sm bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                ₹{quote.plan.pricePerPage} / page
              </span>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-slate-300">
                <dt className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#C7B8A1]" />
                  Page Count
                </dt>
                <dd className="font-semibold text-white">
                  {displayPages} {displayPages === 1 ? 'page' : 'pages'}
                </dd>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <dt>Estimated Words</dt>
                <dd className="font-medium text-slate-100">
                  ~{quote.wordCount.toLocaleString('en-IN')} words
                </dd>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <dt>Calculation</dt>
                <dd className="font-mono text-xs text-slate-200">
                  {displayPages} × ₹{quote.plan.pricePerPage}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-2 text-slate-300">
                <dt className="flex items-center gap-2">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#C7B8A1]" />
                  Est. Delivery
                </dt>
                <dd className="text-right font-medium text-slate-100">
                  {quote.deliveryEstimate.estimatedDateLabel}
                </dd>
              </div>
            </dl>

            <div className="border-t border-slate-700/80 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C7B8A1]">
                Estimated Total Price
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-4xl font-semibold text-white">
                  {formatINR(quote.total)}
                </span>
                <span className="text-xs text-slate-300">INR (est.)</span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Final payable price will be reviewed and confirmed by the admin.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => onProceed(quote)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#FAF8F5]"
            >
              Proceed with This Estimate
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
