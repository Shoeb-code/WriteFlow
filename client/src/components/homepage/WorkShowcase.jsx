import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import {
  ParallaxFrame,
  PerspectiveTiltCard,
  SpatialReveal,
} from '../motion/SpatialPrimitives';
import {
  EditorialMagazineSpread,
  ProjectStackMockup,
  PublicationHeroStage,
} from './PublicationMockups3D';

export default function WorkShowcase() {
  return (
    <section
      id="our-work"
      aria-labelledby="our-work-heading"
      className="scroll-mt-16 border-b border-[#E6DFD3] bg-[#FAF8F5] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Section Header (unobstructed, high contrast) */}
        <SpatialReveal>
          <div className="flex flex-col justify-between gap-6 border-b border-[#DFD7CA] pb-9 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                Our Work · 3D Editorial Studio
              </p>
              <h2
                id="our-work-heading"
                className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem]"
              >
                Built Like Real Publications.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Physical layout depth, layered typography, and bound formatting—presented as
                illustrative studio specimens.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 md:items-end">
              <span className="rounded-sm border border-[#DFD7CA] bg-white px-3 py-1 text-[11px] font-medium text-slate-600">
                Representative Formats · Non-Client Samples
              </span>
              <Link
                to="/our-work"
                className="inline-flex items-center gap-2 rounded-sm border border-[#CFC5B4] bg-white px-5 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8]"
              >
                Explore Sample Archive
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </SpatialReveal>

        {/* ACT I: 3D Unfolding Open Research Publication + Angled Report & Assignment Folio */}
        <div className="mt-14 sm:mt-16">
          <PublicationHeroStage />
        </div>

        {/* ACT II: Asymmetric Editorial Compositions for Distinct Deliverables */}
        <div className="mt-16 space-y-14 sm:mt-24 sm:space-y-20">
          {/* Asymmetric Row A: Stacked Project Reports (7 cols) + Tab-Indexed Notebook Foil (5 cols) */}
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <SpatialReveal>
                <ProjectStackMockup />
              </SpatialReveal>
            </div>

            {/* Layered Notebook Spread with Physical Edge Tabs */}
            <div className="lg:col-span-5 lg:mt-12">
              <SpatialReveal delay={90}>
                <PerspectiveTiltCard maxTilt={2.8} hoverLift={-3}>
                  <article className="relative pr-7">
                    {/* Paper Edge Tab Markers */}
                    <div
                      aria-hidden="true"
                      className="absolute right-0 top-10 flex flex-col gap-2"
                    >
                      {['01', '02', '03'].map((tab, idx) => (
                        <span
                          key={tab}
                          className={`flex h-9 w-7 items-center justify-center rounded-r-sm border border-l-0 border-[#D4C9B8] font-mono text-[10px] font-semibold shadow-xs ${
                            idx === 0
                              ? 'bg-[#1E3A5F] text-white'
                              : 'bg-[#F3EFE8] text-[#7A6A56]'
                          }`}
                        >
                          {tab}
                        </span>
                      ))}
                    </div>

                    <div className="relative overflow-hidden rounded-sm border border-[#D4C9B8] bg-white p-5 shadow-[0_22px_50px_-24px_rgba(15,23,42,0.2)]">
                      <div className="mb-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#8C7A63]">
                        <span>Notebook &amp; Handwritten Work</span>
                        <span>Folio 04</span>
                      </div>

                      <ParallaxFrame
                        src={STUDIO_MEDIA.notebook}
                        alt="Open cloth-bound ruled notebook with neatly organized handwritten notes and brass pen"
                        className="rounded-sm"
                        imgClassName="aspect-[4/3] w-full object-cover"
                        parallaxOffset={16}
                      />

                      <h3 className="mt-4 font-serif text-xl font-semibold text-slate-900">
                        Tab-Indexed Academic Notebooks
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Consistent ruling margins, clean chapter numbering, and legible ink layouts
                        for coursework notebooks.
                      </p>
                    </div>
                  </article>
                </PerspectiveTiltCard>
              </SpatialReveal>
            </div>
          </div>

          {/* Asymmetric Row B: Lab & Practical Technical Plate (5 cols) + Kinfolk Article Spread (7 cols) */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <SpatialReveal>
                <PerspectiveTiltCard maxTilt={2.5} hoverLift={-3}>
                  <article className="overflow-hidden rounded-sm border border-[#D4C9B8] bg-white p-5 shadow-[0_22px_50px_-24px_rgba(15,23,42,0.2)]">
                    <div className="mb-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#8C7A63]">
                      <span>Lab &amp; Practical Files</span>
                      <span>Plate 05</span>
                    </div>

                    <ParallaxFrame
                      src={STUDIO_MEDIA.labPractical}
                      alt="Laboratory practical file open with structured experiment sheets and plotted graph curves"
                      className="rounded-sm"
                      imgClassName="aspect-[4/3] w-full object-cover"
                      parallaxOffset={18}
                    />

                    <div className="mt-4 flex items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-slate-900">
                          Lab &amp; Practical Documentation
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          Experiment aim, apparatus, readings, plotted graphs, and viva-ready
                          results.
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        28 Pages
                      </span>
                    </div>
                  </article>
                </PerspectiveTiltCard>
              </SpatialReveal>
            </div>

            <div className="lg:col-span-7">
              <SpatialReveal delay={90}>
                <EditorialMagazineSpread />
              </SpatialReveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
