import { CheckCircle2, FileText, Layers, MessageSquare, Sparkles } from 'lucide-react';
import { WORDS_PER_PAGE } from '../../utils/constants';

const TRUST_ITEMS = [
  'Transparent Per-Page Pricing',
  'Clear Delivery Estimates',
  'Direct Admin Communication',
];

export default function PricingHero({ standalone = true }) {
  const HeadingTag = standalone ? 'h1' : 'h2';

  return (
    <section
      aria-labelledby="pricing-hero-heading"
      className={
        standalone
          ? 'relative overflow-hidden border-b border-slate-200/80 bg-white'
          : 'relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-10'
      }
    >
      {standalone && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_75%_60%_at_75%_-10%,rgba(37,99,235,0.08),transparent),radial-gradient(ellipse_50%_40%_at_15%_15%,rgba(79,70,229,0.05),transparent)]"
        />
      )}

      <div
        className={
          standalone
            ? 'relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8'
            : 'relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12'
        }
      >
        {/* Left Copy */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            Per-Page Pricing · Starting at ₹8 / page
          </div>

          <HeadingTag
            id="pricing-hero-heading"
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.12]"
          >
            Simple, Transparent Pricing for Every Writing Need.
          </HeadingTag>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Choose the right writing plan based on your requirements and budget. Our per-page
            pricing makes it easier to plan your project without complicated pricing structures.
          </p>

          <ul
            aria-label="Pricing highlights"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-slate-100 pt-5"
          >
            {TRUST_ITEMS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:text-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Illustration: Document & Page Management Visual */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md lg:ml-auto">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-blue-100/70 via-indigo-50/50 to-slate-100/70 blur-xl"
            />
            <div className="relative rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Page-Based Estimator</p>
                    <p className="text-[11px] text-slate-500">
                      1 Page ≈ {WORDS_PER_PAGE} words (configurable)
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  INR (₹)
                </span>
              </div>

              {/* Stacked Document Page Lines */}
              <div className="mt-4 space-y-2.5">
                {[
                  { tier: 'Basic', rate: '₹8 / page', sample: '10 pages → ₹80', active: false },
                  {
                    tier: 'Standard',
                    rate: '₹12 / page',
                    sample: '10 pages → ₹120',
                    active: true,
                  },
                  { tier: 'Premium', rate: '₹15 / page', sample: '10 pages → ₹150', active: false },
                ].map((row) => (
                  <div
                    key={row.tier}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs transition-colors ${
                      row.active
                        ? 'border-blue-200 bg-blue-50/70'
                        : 'border-slate-100 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Layers
                        className={`h-4 w-4 ${row.active ? 'text-blue-600' : 'text-slate-400'}`}
                      />
                      <div>
                        <span className="font-semibold text-slate-900">{row.tier}</span>
                        <span className="ml-2 text-slate-500">{row.rate}</span>
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-slate-800">{row.sample}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600">
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>Final payable amount &amp; delivery date confirmed by admin review.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
