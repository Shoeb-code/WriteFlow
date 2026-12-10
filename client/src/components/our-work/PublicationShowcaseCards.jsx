import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Eye } from 'lucide-react';
import {
  ParallaxFrame,
  PerspectiveTiltCard,
  useDesktopInteractiveMotion,
} from '../motion/SpatialPrimitives';

function SpecimenActionsFooter({ specimen, onInspect, onRequestSimilar, dark = false }) {
  return (
    <div
      className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
        dark ? 'border-white/10' : 'border-[#EAE3D7]'
      }`}
    >
      <div className="min-w-0">
        <p className={`truncate text-xs font-semibold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>
          {specimen.formatLabel}
        </p>
        <p className={`font-mono text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {specimen.pagesLabel}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onInspect(specimen)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors ${
            dark
              ? 'border-slate-500 text-white hover:border-white hover:bg-white/10'
              : 'border-[#CFC5B4] bg-white text-slate-800 hover:border-slate-900'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          View Details
        </button>

        <button
          type="button"
          onClick={() => onRequestSimilar(specimen.workTypeValue)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            dark
              ? 'bg-white text-slate-900 hover:bg-[#F3EFE8]'
              : 'bg-slate-900 text-white hover:bg-[#1E3A5F]'
          }`}
        >
          Request Similar
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/** 1. Research Papers: Open Dual-Page Publication with Stacked Page Thickness */
function ResearchSpreadExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={1.8} hoverLift={-3}>
      <article className="relative pb-2.5">
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-3 right-3 top-3 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-1 left-1.5 right-1.5 top-1.5 rounded-sm border border-[#DDD4C6] bg-[#F8F5EE]"
        />

        <div className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-[#C8BEAC] bg-white shadow-[0_28px_68px_-28px_rgba(15,23,42,0.24)] lg:grid-cols-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-slate-900/[0.06] to-transparent lg:block"
          />

          <div className="border-b border-[#EFECE6] bg-[#FDFCFA] p-6 lg:col-span-6 lg:border-b-0 lg:border-r lg:p-8">
            <div className="mb-4 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
              <span>{specimen.folio} · {specimen.displayCategory}</span>
              <span className="rounded-sm bg-[#FAF8F5] px-2 py-0.5 text-slate-600">
                Illustrative Sample
              </span>
            </div>
            <ParallaxFrame
              src={specimen.image}
              alt={specimen.imageAlt}
              className="rounded-sm"
              imgClassName="aspect-[4/3] w-full object-cover"
              parallaxOffset={16}
            />
          </div>

          <div className="flex flex-col justify-between bg-white p-6 lg:col-span-6 lg:p-8">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E3A5F]">
                Featured Publication Spread
              </span>
              <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug text-slate-900 sm:text-3xl">
                {specimen.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{specimen.shortDesc}</p>

              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#EFECE6] py-4 text-xs">
                {specimen.pageOutline.map((item) => (
                  <div key={item.section}>
                    <p className="font-mono text-[10px] font-semibold text-[#7A6A56]">
                      {item.section}
                    </p>
                    <p className="mt-0.5 text-slate-600">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <SpecimenActionsFooter
              specimen={specimen}
              onInspect={onInspect}
              onRequestSimilar={onRequestSimilar}
            />
          </div>
        </div>
      </article>
    </PerspectiveTiltCard>
  );
}

/** 2. Project Work: Fanned Layered Bound Stack */
function ProjectStackExhibit({ specimen, onInspect, onRequestSimilar }) {
  const stackRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start 85%', 'end 45%'],
  });
  const backRotate = useTransform(scrollYProgress, [0, 1], [-4, -1.2]);
  const midRotate = useTransform(scrollYProgress, [0, 1], [3.5, 1]);

  return (
    <div ref={stackRef} className="relative py-3">
      <motion.div
        aria-hidden="true"
        style={interactive ? { rotateZ: backRotate } : undefined}
        className="absolute inset-x-4 bottom-0 top-6 hidden rounded-sm border border-[#D4C9B8] bg-[#EDE7DC] sm:block"
      />
      <motion.div
        aria-hidden="true"
        style={interactive ? { rotateZ: midRotate } : undefined}
        className="absolute inset-x-2 bottom-1 top-4 hidden rounded-sm border border-[#DCD3C4] bg-[#F7F4EE] sm:block"
      />

      <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3}>
        <article className="relative overflow-hidden rounded-sm border border-[#D4C9B8] bg-white p-6 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)]">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
            <span>{specimen.folio} · {specimen.displayCategory}</span>
            <span className="rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] px-2 py-0.5 text-slate-600">
              Illustrative Sample
            </span>
          </div>

          <ParallaxFrame
            src={specimen.image}
            alt={specimen.imageAlt}
            className="rounded-sm"
            imgClassName="aspect-[16/10] w-full object-cover"
            parallaxOffset={16}
          />

          <h2 className="mt-5 font-serif text-2xl font-semibold text-slate-900">
            {specimen.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{specimen.shortDesc}</p>

          <SpecimenActionsFooter
            specimen={specimen}
            onInspect={onInspect}
            onRequestSimilar={onRequestSimilar}
          />
        </article>
      </PerspectiveTiltCard>
    </div>
  );
}

/** 3. Reports: Deep Navy Hardcover Cover with Cream Page Edges */
function HardcoverReportExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={2.8} hoverLift={-4}>
      <article className="relative pb-2.5 pl-2.5">
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-3.5 right-0 top-2.5 rounded-sm border border-[#D4C9B8] bg-[#F2ECE0]"
        />
        <div className="relative overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] p-6 text-white shadow-[0_26px_58px_-22px_rgba(15,23,42,0.44)]">
          <div aria-hidden="true" className="absolute inset-y-0 left-3.5 w-px bg-white/15" />

          <div className="pl-3">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C7B8A1]">
              <span>{specimen.folio} · {specimen.displayCategory}</span>
              <span>Hardcover</span>
            </div>

            <div className="mt-4 overflow-hidden rounded-sm border border-white/15">
              <img
                src={specimen.image}
                alt={specimen.imageAlt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>

            <h2 className="mt-5 font-serif text-2xl font-semibold text-white">{specimen.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{specimen.shortDesc}</p>

            <SpecimenActionsFooter
              specimen={specimen}
              onInspect={onInspect}
              onRequestSimilar={onRequestSimilar}
              dark
            />
          </div>
        </div>
      </article>
    </PerspectiveTiltCard>
  );
}

/** 4. Lab Files: Technical Drafting & Observation Plate */
function LabTechnicalExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={2.5} hoverLift={-3}>
      <article className="overflow-hidden rounded-sm border border-[#CFC5B4] bg-white p-6 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.2)]">
        <div className="mb-4 flex items-center justify-between border-b border-[#EFECE6] pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A6A56]">
          <span>{specimen.folio} · {specimen.displayCategory}</span>
          <span>Diagram &amp; Data</span>
        </div>

        <ParallaxFrame
          src={specimen.image}
          alt={specimen.imageAlt}
          className="rounded-sm"
          imgClassName="aspect-[4/3] w-full object-cover"
          parallaxOffset={16}
        />

        <h2 className="mt-5 font-serif text-2xl font-semibold text-slate-900">{specimen.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{specimen.shortDesc}</p>

        <SpecimenActionsFooter
          specimen={specimen}
          onInspect={onInspect}
          onRequestSimilar={onRequestSimilar}
        />
      </article>
    </PerspectiveTiltCard>
  );
}

/** 5. Articles: Two-Column Kinfolk-Style Editorial Magazine Spread */
function MagazineSpreadExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={2} hoverLift={-3}>
      <article className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-[#D4C9B8] bg-white shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] sm:grid-cols-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-6 -translate-x-1/2 bg-gradient-to-r from-transparent via-slate-900/[0.06] to-transparent sm:block"
        />

        <div className="bg-[#EFEAE1] sm:col-span-6">
          <img
            src={specimen.image}
            alt={specimen.imageAlt}
            loading="lazy"
            decoding="async"
            className="h-full min-h-[260px] w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between bg-[#FDFCFA] p-6 sm:col-span-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
              <span>{specimen.folio} · {specimen.displayCategory}</span>
              <span>Spread</span>
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold leading-snug text-slate-900">
              {specimen.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{specimen.shortDesc}</p>
          </div>

          <SpecimenActionsFooter
            specimen={specimen}
            onInspect={onInspect}
            onRequestSimilar={onRequestSimilar}
          />
        </div>
      </article>
    </PerspectiveTiltCard>
  );
}

/** 6. Assignments: Layered Academic Cover Sheets */
function AssignmentLayersExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={2.6} hoverLift={-3}>
      <article className="relative pt-3 pl-2">
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-0 bottom-4 -rotate-1 rounded-sm border border-[#D4C9B8] bg-[#EFEAE1]"
        />
        <div className="relative overflow-hidden rounded-sm border border-[#CFC5B4] bg-white p-6 shadow-[0_20px_46px_-24px_rgba(15,23,42,0.18)]">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
            <span>{specimen.folio} · {specimen.displayCategory}</span>
            <span>Layered Cover</span>
          </div>

          <div className="overflow-hidden rounded-sm border border-[#E6DFD3] bg-[#FAF8F5]">
            <img
              src={specimen.image}
              alt={specimen.imageAlt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          <h2 className="mt-5 font-serif text-xl font-semibold text-slate-900">
            {specimen.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {specimen.shortDesc}
          </p>

          <SpecimenActionsFooter
            specimen={specimen}
            onInspect={onInspect}
            onRequestSimilar={onRequestSimilar}
          />
        </div>
      </article>
    </PerspectiveTiltCard>
  );
}

/** 7. Notebook Work: Open Notebook with Protruding Index Tabs */
function OpenNotebookExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={2.6} hoverLift={-3}>
      <article className="relative pr-7">
        <div aria-hidden="true" className="absolute right-0 top-10 flex flex-col gap-2">
          {['01', '02', '03'].map((tab, idx) => (
            <span
              key={tab}
              className={`flex h-9 w-7 items-center justify-center rounded-r-sm border border-l-0 border-[#D4C9B8] font-mono text-[10px] font-semibold shadow-xs ${
                idx === 0 ? 'bg-[#1E3A5F] text-white' : 'bg-[#F3EFE8] text-[#7A6A56]'
              }`}
            >
              {tab}
            </span>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-sm border border-[#D4C9B8] bg-white p-6 shadow-[0_20px_46px_-24px_rgba(15,23,42,0.2)]">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
            <span>{specimen.folio} · {specimen.displayCategory}</span>
            <span>Ruled Pages</span>
          </div>

          <div className="overflow-hidden rounded-sm border border-[#E6DFD3]">
            <img
              src={specimen.image}
              alt={specimen.imageAlt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          <h2 className="mt-5 font-serif text-xl font-semibold text-slate-900">
            {specimen.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {specimen.shortDesc}
          </p>

          <SpecimenActionsFooter
            specimen={specimen}
            onInspect={onInspect}
            onRequestSimilar={onRequestSimilar}
          />
        </div>
      </article>
    </PerspectiveTiltCard>
  );
}

/** 8. Practical Files: Cloth-Bound Spine Record Book */
function PracticalBinderExhibit({ specimen, onInspect, onRequestSimilar }) {
  return (
    <PerspectiveTiltCard maxTilt={2.6} hoverLift={-3}>
      <article className="relative overflow-hidden rounded-sm border border-[#C8BEAC] bg-[#FAF8F5] shadow-[0_20px_46px_-24px_rgba(15,23,42,0.2)]">
        {/* Bound Dark Spine Edge */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-3.5 border-r border-slate-700 bg-[#1E293B]"
        />

        <div className="p-6 pl-8">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
            <span>{specimen.folio} · {specimen.displayCategory}</span>
            <span>Bound Record</span>
          </div>

          <div className="overflow-hidden rounded-sm border border-[#DFD7CA] bg-white">
            <img
              src={specimen.image}
              alt={specimen.imageAlt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          <h2 className="mt-5 font-serif text-xl font-semibold text-slate-900">
            {specimen.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {specimen.shortDesc}
          </p>

          <SpecimenActionsFooter
            specimen={specimen}
            onInspect={onInspect}
            onRequestSimilar={onRequestSimilar}
          />
        </div>
      </article>
    </PerspectiveTiltCard>
  );
}

const TREATMENT_COMPONENTS = {
  'research-spread': ResearchSpreadExhibit,
  'project-stack': ProjectStackExhibit,
  'report-cover': HardcoverReportExhibit,
  'lab-technical': LabTechnicalExhibit,
  'magazine-spread': MagazineSpreadExhibit,
  'assignment-layers': AssignmentLayersExhibit,
  'open-notebook': OpenNotebookExhibit,
  'practical-binder': PracticalBinderExhibit,
};

export default function PublicationExhibit({ specimen, onInspect, onRequestSimilar }) {
  const Component = TREATMENT_COMPONENTS[specimen.treatment] || LabTechnicalExhibit;
  return (
    <Component
      specimen={specimen}
      onInspect={onInspect}
      onRequestSimilar={onRequestSimilar}
    />
  );
}
