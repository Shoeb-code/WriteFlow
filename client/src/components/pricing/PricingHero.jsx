import { CheckCircle2, FileText, Layers, MessageSquare } from 'lucide-react';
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
          ? 'border-b border-[#E6DFD3] bg-[#FAF8F5]'
          : 'rounded-md border border-[#DFD7CA] bg-[#FAF8F5] p-6 sm:p-10'
      }
    >
      <div
        className={
          standalone
            ? 'mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8'
            : 'grid grid-cols-1 items-center gap-8 lg:grid-cols-12'
        }
      >
        {/* Left Copy */}
        <div className="space-y-6 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            Transparent Per-Page Pricing · Starting ₹8 / page
          </p>

          <HeadingTag
            id="pricing-hero-heading"
            className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.1]"
          >
            Simple, Transparent Pricing for Every Writing Need.
          </HeadingTag>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Choose the right writing plan based on your requirements and budget. Our per-page
            pricing makes it easier to plan your project without complicated pricing structures.
          </p>

          <ul
            aria-label="Pricing highlights"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[#E6DFD3] pt-5"
          >
            {TRUST_ITEMS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:text-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E3A5F]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Illustration: Document & Page Management Visual */}
        <div className="lg:col-span-5">
          <div className="rounded-md border border-[#DFD7CA] bg-white p-6 shadow-md shadow-slate-900/5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F3EFE8] text-[#1E3A5F]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Page-Based Estimator</p>
                  <p className="text-[11px] text-slate-500">
                    1 Page ≈ {WORDS_PER_PAGE} words (configurable)
                  </p>
                </div>
              </div>
              <span className="rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                INR (₹)
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { tier: 'Basic', rate: '₹8 / page', sample: '10 pages → ₹80', active: false },
                { tier: 'Standard', rate: '₹12 / page', sample: '10 pages → ₹120', active: true },
                { tier: 'Premium', rate: '₹15 / page', sample: '10 pages → ₹150', active: false },
              ].map((row) => (
                <div
                  key={row.tier}
                  className={`flex items-center justify-between rounded-sm border px-4 py-3 text-xs ${
                    row.active
                      ? 'border-[#1E3A5F] bg-[#F3EFE8]/70'
                      : 'border-slate-100 bg-[#FAF8F5]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Layers
                      className={`h-4 w-4 ${row.active ? 'text-[#1E3A5F]' : 'text-slate-400'}`}
                    />
                    <div>
                      <span className="font-semibold text-slate-900">{row.tier}</span>
                      <span className="ml-2 text-slate-500">{row.rate}</span>
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-slate-900">{row.sample}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 py-2.5 text-[11px] text-slate-600">
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
              <span>Final payable amount &amp; delivery date confirmed by admin review.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
