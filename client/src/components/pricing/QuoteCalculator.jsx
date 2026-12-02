import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  FileText,
  Info,
  Layers,
  Minus,
  Plus,
} from 'lucide-react';
import {
  calculateQuote,
  formatINR,
  PRICING_PLANS,
  WORDS_PER_PAGE,
} from '../../utils/constants';
import Button from '../common/Button';

const PAGE_PRESETS = [5, 10, 15, 20, 30];

export default function QuoteCalculator({
  pricingPlan,
  onPlanChange,
  pages,
  onPagesChange,
  preferredDeliveryDate,
  onDateChange,
  onProceed,
  proceedLabel = 'Proceed to Writing Request',
}) {
  const [rawInput, setRawInput] = useState(String(pages || 10));
  const [validationError, setValidationError] = useState('');

  const displayValue =
    Number(rawInput) === Number(pages) && rawInput !== '' ? rawInput : String(pages);

  const safePages = Number.isInteger(Number(pages)) && Number(pages) >= 1 ? Number(pages) : 1;
  const quote = calculateQuote({
    pricingPlan,
    pages: safePages,
  });

  const minDate = new Date().toISOString().split('T')[0];

  const validateAndApplyPages = (nextValue) => {
    setRawInput(nextValue);

    if (nextValue.trim() === '') {
      setValidationError('Please enter a positive whole number of pages (at least 1).');
      return;
    }

    const parsed = Number(nextValue);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setValidationError('Number of pages must be a positive whole integer (1 or more).');
      return;
    }

    if (parsed > 2000) {
      setValidationError(
        'Maximum single estimate is 2,000 pages. Contact admin for larger orders.'
      );
      onPagesChange(2000);
      setRawInput('2000');
      return;
    }

    setValidationError('');
    onPagesChange(parsed);
  };

  const stepPages = (delta) => {
    const next = Math.max(1, Math.min(2000, safePages + delta));
    setValidationError('');
    setRawInput(String(next));
    onPagesChange(next);
  };

  const applyPreset = (preset) => {
    setValidationError('');
    setRawInput(String(preset));
    onPagesChange(preset);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Interactive Controls */}
      <div className="space-y-6 rounded-md border border-[#DFD7CA] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
        <div>
          <h3 className="font-serif text-xl font-semibold text-slate-900">
            Interactive Price Calculator
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Select your plan, enter the number of pages, and pick a preferred delivery date.
          </p>
        </div>

        {/* 1. Select Pricing Plan */}
        <div className="space-y-2.5">
          <span className="block text-sm font-semibold text-slate-800">
            1. Select Pricing Plan
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PRICING_PLANS.map((plan) => {
              const active = pricingPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => onPlanChange(plan.id)}
                  className={`flex flex-col items-start rounded-md border p-3.5 text-left transition-all ${
                    active
                      ? 'border-[#1E3A5F] bg-[#F3EFE8]/80 ring-1 ring-[#1E3A5F]'
                      : 'border-[#DFD7CA] bg-white hover:border-slate-400 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{plan.name}</span>
                    {plan.badge && (
                      <span className="rounded-sm bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Popular
                      </span>
                    )}
                  </div>
                  <span className="mt-1 font-serif text-lg font-semibold text-[#1E3A5F]">
                    ₹{plan.pricePerPage}
                    <span className="font-sans text-xs font-normal text-slate-500"> / page</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Enter Number of Pages */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="calc-pages" className="text-sm font-semibold text-slate-800">
              2. Enter Number of Pages
            </label>
            <span className="rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-medium text-slate-700">
              ≈ {quote.wordCount.toLocaleString()} words ({WORDS_PER_PAGE} words/page)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-md border border-[#CFC5B4] bg-white">
              <button
                type="button"
                onClick={() => stepPages(-1)}
                disabled={safePages <= 1}
                className="p-3 text-slate-600 transition-colors hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Decrease pages"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="calc-pages"
                type="number"
                inputMode="numeric"
                min={1}
                max={2000}
                step={1}
                value={rawInput === '' ? '' : displayValue}
                onChange={(e) => validateAndApplyPages(e.target.value)}
                onBlur={() => {
                  if (validationError) {
                    setRawInput(String(safePages));
                    setValidationError('');
                  }
                }}
                className="w-24 border-x border-[#E6DFD3] py-2.5 text-center text-base font-bold text-slate-900 focus:outline-none"
                aria-invalid={Boolean(validationError)}
              />
              <button
                type="button"
                onClick={() => stepPages(1)}
                className="p-3 text-slate-600 transition-colors hover:bg-[#FAF8F5]"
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
                  onClick={() => applyPreset(preset)}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    safePages === preset && !validationError
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : 'border-[#DFD7CA] bg-[#FAF8F5] text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {preset} pages
                </button>
              ))}
            </div>
          </div>

          {validationError && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600" role="alert">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {validationError}
            </p>
          )}
        </div>

        {/* 3. Preferred Delivery Date */}
        {onDateChange && (
          <div className="space-y-2 border-t border-[#E6DFD3] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="calc-delivery-date" className="text-sm font-semibold text-slate-800">
                3. Preferred Delivery Date
              </label>
              <span className="text-xs text-slate-500">
                Indicative: {quote.deliveryEstimate.estimate}
              </span>
            </div>
            <input
              id="calc-delivery-date"
              type="date"
              min={minDate}
              value={preferredDeliveryDate || ''}
              onChange={(e) => onDateChange(e.target.value)}
              className="block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none sm:max-w-xs"
            />
          </div>
        )}
      </div>

      {/* Right: Prominent Live Estimate Summary */}
      <div className="flex flex-col justify-between rounded-md border border-[#1E293B] bg-[#132238] p-6 text-white shadow-lg sm:p-8 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C7B8A1]">
              Estimated Summary
            </span>
            <span className="rounded-sm border border-slate-600 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-200">
              {quote.plan.name} Plan
            </span>
          </div>

          <div className="mt-6 rounded-md border border-slate-700 bg-slate-900/60 p-5">
            <p className="text-xs font-medium text-slate-400">Estimated Total Price</p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span
                data-testid="calculator-total"
                className="font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl"
              >
                {formatINR(quote.total)}
              </span>
              <span className="text-xs font-medium text-slate-300">
                {quote.pages} {quote.pages === 1 ? 'page' : 'pages'} × ₹{quote.plan.pricePerPage}
              </span>
            </div>
          </div>

          <dl className="mt-6 space-y-3.5 text-sm">
            <div className="flex items-center justify-between gap-3 text-slate-300">
              <dt className="flex items-center gap-2 text-slate-400">
                <Layers className="h-4 w-4" />
                Selected Plan
              </dt>
              <dd className="font-semibold text-white">
                {quote.plan.name} (₹{quote.plan.pricePerPage}/page)
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 text-slate-300">
              <dt className="flex items-center gap-2 text-slate-400">
                <FileText className="h-4 w-4" />
                Estimated Word Count
              </dt>
              <dd className="font-semibold text-white">
                ~{quote.wordCount.toLocaleString()} words
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 text-slate-300">
              <dt className="flex items-center gap-2 text-slate-400">
                <Calendar className="h-4 w-4" />
                Indicative Timeline
              </dt>
              <dd className="text-right font-semibold text-[#E8DFD1]">
                {quote.deliveryEstimate.estimatedDateLabel}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 space-y-3 border-t border-slate-700/80 pt-5">
          <Button
            onClick={() => onProceed(quote)}
            disabled={Boolean(validationError)}
            className="w-full rounded-md bg-white py-3.5 text-sm font-semibold text-slate-900 hover:bg-[#FAF8F5]"
            size="lg"
          >
            {proceedLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-300">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7B8A1]" />
            <span>
              Displayed amount is an estimate, subject to admin confirmation after reviewing your
              submitted requirements.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
