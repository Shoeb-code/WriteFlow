import {
  ArrowRight,
  Calculator,
  CalendarClock,
  Check,
  FileText,
  Info,
  Minus,
  Plus,
} from 'lucide-react';
import { calculateQuote, formatINR, WORDS_PER_PAGE } from '../../utils/constants';
import { PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

export default function QuoteCalculator({
  plans = [],
  timeline = null,
  pricingInformation = null,
  selectedPlanId,
  onSelectPlan,
  pages,
  onChangePages,
  onProceed,
}) {
  if (!Array.isArray(plans) || plans.length === 0) {
    return null;
  }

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

  const handleStepPages = (delta) => {
    const next = Math.max(1, Math.min(2000, quote.pages + delta));
    onChangePages(next);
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
      className="border-y border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="flex flex-col justify-between gap-4 pb-8 md:flex-row md:items-end">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
                <Calculator className="h-3.5 w-3.5 text-[#1E3A5F]" />
                Interactive Cost Estimator
              </div>
              <h2
                id="calculator-heading"
                className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                Calculate Your Estimate.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              {pricingInformation?.calculatorHelperText ||
                `All page estimates map to ~${WORDS_PER_PAGE} words per page using live configured tier rates.`}
            </p>
          </div>
        </SpatialReveal>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Interactive Controls Panel */}
          <div className="flex flex-col justify-between space-y-8 rounded-sm border border-[#DFD7CA] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <div className="space-y-8">
              {/* 1. Plan Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-900">
                  1. Select Pricing Tier
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {plans.map((plan) => {
                    const active = quote.plan.id === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => onSelectPlan(plan.id)}
                        className={`flex cursor-pointer flex-col justify-between rounded-sm border p-4 text-left transition-all ${
                          active
                            ? 'border-[#1E3A5F] bg-[#FAF8F5] ring-1 ring-[#1E3A5F]'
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
                        <p className="mt-2 font-serif text-2xl font-semibold text-slate-900">
                          ₹{plan.pricePerPage}
                          <span className="font-sans text-xs font-normal text-slate-500">
                            {' '}
                            / page
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Page Volume + Stepper + Slider */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="calc-page-count" className="text-sm font-semibold text-slate-900">
                    2. Specify Page Count
                  </label>
                  <span className="rounded-sm bg-[#FAF8F5] px-2.5 py-1 font-mono text-xs font-medium text-slate-600">
                    ~{quote.wordCount.toLocaleString('en-IN')} words
                  </span>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center overflow-hidden rounded-sm border border-[#CFC5B4] bg-white sm:w-48">
                    <button
                      type="button"
                      onClick={() => handleStepPages(-1)}
                      aria-label="Decrease pages"
                      className="flex h-11 w-10 shrink-0 cursor-pointer items-center justify-center border-r border-[#E6DFD3] text-slate-600 transition-colors hover:bg-[#FAF8F5] hover:text-slate-900"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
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
                      className="h-11 w-full bg-white text-center font-serif text-lg font-semibold text-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleStepPages(1)}
                      aria-label="Increase pages"
                      className="flex h-11 w-10 shrink-0 cursor-pointer items-center justify-center border-l border-[#E6DFD3] text-slate-600 transition-colors hover:bg-[#FAF8F5] hover:text-slate-900"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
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
                    <div className="flex justify-between font-mono text-[10px] text-slate-400">
                      <span>1p</span>
                      <span>25p</span>
                      <span>50p</span>
                      <span>100+p</span>
                    </div>
                  </div>
                </div>

                {/* Quick Page Presets */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">Presets:</span>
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
            </div>

            {/* Estimate Disclaimer */}
            <div className="flex items-start gap-2.5 rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] p-4 text-xs leading-relaxed text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
              <p>
                <span className="font-semibold text-slate-900">
                  {pricingInformation?.estimateNoticeTitle || 'Estimate Notice'}:
                </span>{' '}
                {pricingInformation?.estimateNoticeBody ||
                  'The displayed calculator amount is an estimate. Final pricing and delivery dates are confirmed after admin review.'}
              </p>
            </div>
          </div>

          {/* Right Dimensional 3D Estimate Folio */}
          <div className="lg:col-span-5">
            <PerspectiveTiltCard maxTilt={1.8} hoverLift={-2} className="h-full">
              <div className="relative h-full pb-2 pr-2">
                {/* Layered Cream Paper Edge Under Summary Edition */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-2 right-0 top-2 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
                />
                <div className="relative flex h-full flex-col justify-between rounded-sm border border-[#1E293B] bg-[#132238] p-6 text-white shadow-[0_26px_60px_-24px_rgba(15,23,42,0.4)] sm:p-8">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7B8A1]">
                          Live Estimate Summary
                        </p>
                        <p className="mt-1 font-serif text-xl font-medium text-white">
                          {quote.plan.name} Tier
                        </p>
                      </div>
                      <span className="rounded-sm bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white">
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
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7B8A1]">
                        Estimated Total
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span
                          data-testid="calculator-total"
                          className="font-serif text-4xl font-semibold text-white sm:text-5xl"
                        >
                          {formatINR(quote.total)}
                        </span>
                        <span className="text-xs text-slate-300">INR (est.)</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-300">
                        Final payable price is confirmed by the admin upon review.
                      </p>
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => onProceed(quote)}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#FAF8F5]"
                    >
                      Proceed with This Estimate
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </PerspectiveTiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
