import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import {
  ParallaxFrame,
  PerspectiveTiltCard,
  SpatialReveal,
} from '../motion/SpatialPrimitives';

const SUPPORTING_DISCIPLINES = [
  {
    title: 'Notebook Work',
    note: 'Open ruled notebooks with legible notes and chapter index tabs.',
    tag: 'Handwritten & Notes',
    image: STUDIO_MEDIA.notebook,
    style: 'tabs',
  },
  {
    title: 'Lab Files',
    note: 'Aim, apparatus, readings, and plotted graphs structured clearly.',
    tag: 'Lab Records',
    image: STUDIO_MEDIA.labPractical,
    style: 'plate',
  },
  {
    title: 'Practical Files',
    note: 'Bound record books formatted cleanly for viva evaluations.',
    tag: 'Bound Volume',
    image: STUDIO_MEDIA.technical,
    style: 'spine',
  },
  {
    title: 'Project Work',
    note: 'Linen-bound capstones, chapter indexes, and final synopses.',
    tag: 'Monographs',
    image: STUDIO_MEDIA.projectWork,
    style: 'stack',
  },
  {
    title: 'Reports',
    note: 'Executive briefs and analytical documents with clean cover hierarchy.',
    tag: 'Hardcover',
    image: STUDIO_MEDIA.business,
    style: 'navy',
  },
  {
    title: 'Articles',
    note: 'Long-form essays and editorial spreads built for clear reading.',
    tag: 'Editorial Spread',
    image: STUDIO_MEDIA.article,
    style: 'plate',
  },
];

export default function AboutWorkAreasSection() {
  return (
    <section
      aria-labelledby="about-work-areas-heading"
      className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="flex flex-col justify-between gap-6 border-b border-[#DFD7CA] pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                What We Work On
              </p>
              <h2
                id="about-work-areas-heading"
                className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]"
              >
                Eight Disciplines. Treated Like Real Publications.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-sm border border-[#CFC5B4] bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:border-slate-900"
              >
                Explore Services
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/our-work"
                className="inline-flex items-center gap-2 rounded-sm bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A5F]"
              >
                Explore Our Work
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </SpatialReveal>

        {/* Featured 2-Up Publications: Assignments + Research Papers */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 1. Academic Assignment Cover */}
          <div className="lg:col-span-5">
            <SpatialReveal>
              <PerspectiveTiltCard maxTilt={2.4} hoverLift={-3}>
                <article className="relative pt-3 pl-2">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-3 top-0 bottom-3 -rotate-1 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
                  />
                  <div className="relative rounded-sm border border-[#CFC5B4] bg-white p-6 shadow-[0_22px_50px_-24px_rgba(15,23,42,0.18)]">
                    <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
                      <span>01 · Academic Cover</span>
                      <span>Illustrative</span>
                    </div>
                    <ParallaxFrame
                      src={STUDIO_MEDIA.academic}
                      alt="Structured coursework assignment pages on daylight wooden desk"
                      className="rounded-sm"
                      imgClassName="aspect-[4/3] w-full object-cover"
                      parallaxOffset={14}
                    />
                    <h3 className="mt-5 font-serif text-2xl font-semibold text-slate-900">
                      Assignments
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Coursework essays, problem briefs, and structured academic submissions aligned
                      to your guidelines.
                    </p>
                  </div>
                </article>
              </PerspectiveTiltCard>
            </SpatialReveal>
          </div>

          {/* 2. Open Research Publication Spread */}
          <div className="lg:col-span-7">
            <SpatialReveal delay={80}>
              <PerspectiveTiltCard maxTilt={2} hoverLift={-3}>
                <article className="relative pb-2.5">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-3 right-3 top-3 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
                  />
                  <div className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-[#C8BEAC] bg-white shadow-[0_24px_56px_-26px_rgba(15,23,42,0.22)] sm:grid-cols-12">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-6 -translate-x-1/2 bg-gradient-to-r from-transparent via-slate-900/[0.06] to-transparent sm:block"
                    />
                    <div className="bg-[#FDFCFA] p-5 sm:col-span-6 sm:p-6">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
                        02 · Open Research Spread
                      </span>
                      <div className="mt-3 overflow-hidden rounded-sm border border-[#E6DFD3]">
                        <img
                          src={STUDIO_MEDIA.academic}
                          alt="Research paper synthesis figures beside dot-grid notebook"
                          loading="lazy"
                          decoding="async"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col justify-between p-5 sm:col-span-6 sm:p-6">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1E3A5F]">
                          Illustrative Specimen
                        </span>
                        <h3 className="mt-3 font-serif text-2xl font-semibold text-slate-900">
                          Research Papers
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          Methodical literature reviews, investigative studies, clean methodology
                          tables, and bibliography structure.
                        </p>
                      </div>
                      <p className="mt-5 border-t border-[#EFECE6] pt-3 font-mono text-[11px] text-slate-500">
                        Abstract · Methodology · Citations
                      </p>
                    </div>
                  </div>
                </article>
              </PerspectiveTiltCard>
            </SpatialReveal>
          </div>
        </div>

        {/* Six Remaining Disciplines with Individual Mockup Framing */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SUPPORTING_DISCIPLINES.map((item, idx) => {
            const isNavy = item.style === 'navy';
            const isSpine = item.style === 'spine';
            return (
              <SpatialReveal key={item.title} delay={(idx % 3) * 70}>
                <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3} className="h-full">
                  <article
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-sm border p-5 transition-colors ${
                      isNavy
                        ? 'border-[#1E293B] bg-[#132238] text-white shadow-md'
                        : 'border-[#DFD7CA] bg-white text-slate-900 hover:border-[#A89E8E]'
                    } ${isSpine ? 'pl-8' : ''}`}
                  >
                    {isSpine && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-3 border-r border-slate-700 bg-[#1E293B]"
                      />
                    )}
                    <div>
                      <div
                        className={`mb-3 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.16em] ${
                          isNavy ? 'text-[#C7B8A1]' : 'text-[#8C7A63]'
                        }`}
                      >
                        <span>{item.tag}</span>
                        <span>Sample Visual</span>
                      </div>
                      <div
                        className={`overflow-hidden rounded-sm border ${
                          isNavy ? 'border-white/15' : 'border-[#E6DFD3]'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={`${item.title} editorial visual`}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                      <h3
                        className={`mt-4 font-serif text-xl font-semibold ${
                          isNavy ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-1.5 text-sm leading-relaxed ${
                          isNavy ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {item.note}
                      </p>
                    </div>
                  </article>
                </PerspectiveTiltCard>
              </SpatialReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
