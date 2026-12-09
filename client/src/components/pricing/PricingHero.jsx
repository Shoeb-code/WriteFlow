import { ArrowRight, Calculator } from 'lucide-react';
import { PRICING_PLANS, WORDS_PER_PAGE } from '../../utils/constants';
import { SpatialReveal } from '../motion/SpatialPrimitives';
import { PricingHeroStage3D } from './PricingVisuals3D';

export default function PricingHero({
  plans = PRICING_PLANS,
  hero = null,
  onStartProject,
}) {
  const activePrices = (plans || [])
    .map((p) => Number(p.pricePerPage))
    .filter((n) => Number.isFinite(n) && n > 0);
  const minRate = activePrices.length > 0 ? Math.min(...activePrices) : null;

  const eyebrow = hero?.eyebrow || 'TRANSPARENT PRICING';
  const headline = hero?.headline || 'The Right Work. The Right Value.';
  const description =
    hero?.description ||
    'Professional writing and documentation, thoughtfully priced around your requirements.';

  const trustPoints =
    Array.isArray(hero?.trustPoints) && hero.trustPoints.length > 0
      ? hero.trustPoints.map((t) => t.label || t)
      : ['Per-page clarity', 'No hidden charges', 'Admin-confirmed dates'];

  return (
    <section
      aria-labelledby="pricing-hero-heading"
      className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-12 sm:py-16"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Editorial Headline */}
        <div className="lg:col-span-5">
          <SpatialReveal className="space-y-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
            {eyebrow}
          </p>

          <h1
            id="pricing-hero-heading"
            className="font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.06]"
          >
            {headline}
          </h1>

          <p className="max-w-md text-base leading-relaxed text-slate-600">{description}</p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={onStartProject}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-slate-900 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 focus:ring-offset-[#FAF8F5]"
            >
              Start Your Project
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href="#pricing-calculator"
              className="inline-flex items-center gap-2 rounded-sm border border-[#CFC5B4] bg-white px-5 py-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8]"
            >
              <Calculator className="h-4 w-4 text-[#1E3A5F]" />
              Estimate Cost
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E6DFD3] pt-5 text-xs text-slate-500">
            {trustPoints.map((point, idx) => (
              <span key={point} className="inline-flex items-center gap-4">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{point}</span>
              </span>
            ))}
          </div>
          </SpatialReveal>
        </div>

        {/* Right Compact 3D Publication Showcase */}
        <div className="lg:col-span-7">
          <SpatialReveal delay={80}>
            <PricingHeroStage3D minRate={minRate} wordsPerPage={WORDS_PER_PAGE} />
          </SpatialReveal>
        </div>
      </div>
    </section>
  );
}
