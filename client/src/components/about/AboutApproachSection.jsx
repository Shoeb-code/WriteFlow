import { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import {
  EDITORIAL_EASE,
  PerspectiveTiltCard,
  SpatialReveal,
  useDesktopInteractiveMotion,
} from '../motion/SpatialPrimitives';

const APPROACH_STAGES = [
  {
    number: '01',
    title: 'Understand the Requirements',
    summary:
      'Every submission is read thoroughly—category, page count, syllabus notes, language, and uploaded reference material.',
    artifactLabel: 'Initial Requirement Brief',
    artifactMeta: 'Category · Pages · Reference Attachments',
    image: STUDIO_MEDIA.notebook,
    imageAlt: 'Structured requirement notes and reference outline on cream desk',
    mode: 'brief',
  },
  {
    number: '02',
    title: 'Plan the Work',
    summary:
      'Scope, section sequence, formatting style, and realistic completion schedule are organized before drafting begins.',
    artifactLabel: 'Research & Planning Dossier',
    artifactMeta: 'Section Outline · Formatting Plan · Date Confirmed',
    image: STUDIO_MEDIA.academic,
    imageAlt: 'Research plan pages with analytical figures beside dot-grid notebook',
    mode: 'plan',
  },
  {
    number: '03',
    title: 'Create with Care',
    summary:
      'Each section is drafted and structured cleanly around your instructions—whether typed documentation or ruled notebook pages.',
    artifactLabel: 'Layered Notebook & Manuscript Pages',
    artifactMeta: 'Consistent Headings · Neat Margins · Readable Flow',
    image: STUDIO_MEDIA.article,
    imageAlt: 'Focused editorial drafting on laptop beside open notebook',
    mode: 'draft',
  },
  {
    number: '04',
    title: 'Prepare the Final Delivery',
    summary:
      'Final formatting, cover hierarchy, diagrams, and pagination are checked cleanly ahead of your confirmed delivery date.',
    artifactLabel: 'Polished Final Publication',
    artifactMeta: 'Cover Finish · Page Order · Delivery Ready',
    image: STUDIO_MEDIA.projectWork,
    imageAlt: 'Completed bound project monograph and printed sheets ready for delivery',
    mode: 'final',
  },
];

function TransformingPublicationStage({ stage, prefersReduced }) {
  return (
    <PerspectiveTiltCard maxTilt={2} hoverLift={-3}>
      <div className="relative pb-3 pr-3">
        {/* Physical Paper Depth Stack Under Stage */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-3.5 right-0 top-3.5 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-1.5 left-1.5 right-1.5 top-1.5 rounded-sm border border-[#DDD4C6] bg-[#F8F5EE]"
        />

        <motion.div
          key={stage.number}
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          className={`relative overflow-hidden rounded-sm border p-6 sm:p-8 ${
            stage.mode === 'final'
              ? 'border-[#1E293B] bg-[#132238] text-white shadow-[0_28px_64px_-24px_rgba(15,23,42,0.45)]'
              : 'border-[#C8BEAC] bg-white text-slate-900 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)]'
          }`}
        >
          {/* Stage Bar Header */}
          <div
            className={`flex items-center justify-between border-b pb-4 font-mono text-[11px] uppercase tracking-[0.18em] ${
              stage.mode === 'final'
                ? 'border-white/15 text-[#C7B8A1]'
                : 'border-[#EFECE6] text-[#7A6A56]'
            }`}
          >
            <span>Stage {stage.number} / 04</span>
            <span>{stage.artifactLabel}</span>
          </div>

          {/* Embedded Publication Visual */}
          <div
            className={`mt-5 overflow-hidden rounded-sm border ${
              stage.mode === 'final' ? 'border-white/15 bg-slate-800' : 'border-[#E6DFD3] bg-[#EFEAE1]'
            }`}
          >
            <img
              src={stage.image}
              alt={stage.imageAlt}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          {/* Caption & Stage Spec */}
          <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h3
                className={`font-serif text-2xl font-semibold ${
                  stage.mode === 'final' ? 'text-white' : 'text-slate-900'
                }`}
              >
                {stage.title}
              </h3>
              <p
                className={`mt-1.5 max-w-lg text-sm leading-relaxed ${
                  stage.mode === 'final' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {stage.summary}
              </p>
            </div>
            <span
              className={`shrink-0 font-mono text-[10px] uppercase tracking-wider ${
                stage.mode === 'final' ? 'text-[#C7B8A1]' : 'text-[#8C7A63]'
              }`}
            >
              {stage.artifactMeta}
            </span>
          </div>
        </motion.div>
      </div>
    </PerspectiveTiltCard>
  );
}

export default function AboutApproachSection() {
  const sectionRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();
  const prefersReduced = useReducedMotion();

  const [activeIdx, setActiveIdx] = useState(0);
  const [userLocked, setUserLocked] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 72%', 'end 45%'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!interactive || userLocked) return;
    const computed = Math.min(3, Math.max(0, Math.floor(latest * 3.99)));
    setActiveIdx((prev) => (prev === computed ? prev : computed));
  });

  const handleSelectStage = (idx) => {
    setUserLocked(true);
    setActiveIdx(idx);
  };

  const activeStage = APPROACH_STAGES[activeIdx] || APPROACH_STAGES[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-approach-heading"
      className="border-b border-[#E6DFD3] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Our Approach
            </p>
            <h2
              id="about-approach-heading"
              className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.7rem]"
            >
              From Understanding to Delivery.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Follow how an initial brief evolves through careful planning and layered drafting into
              a finished publication. Select any stage below or scroll naturally.
            </p>
          </div>
        </SpatialReveal>

        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Interactive Chapter Index */}
          <div className="lg:col-span-5">
            <ol className="divide-y divide-[#E6DFD3] border-y border-[#E6DFD3]">
              {APPROACH_STAGES.map((stage, idx) => {
                const active = idx === activeIdx;
                return (
                  <li key={stage.number}>
                    <button
                      type="button"
                      onClick={() => handleSelectStage(idx)}
                      aria-current={active ? 'step' : undefined}
                      className={`group flex w-full cursor-pointer items-start gap-4 px-2 py-5 text-left transition-colors ${
                        active ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border font-mono text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                            : 'border-[#CFC5B4] bg-white text-[#7A6A56] group-hover:border-slate-900'
                        }`}
                      >
                        {stage.number}
                      </span>
                      <div>
                        <h3
                          className={`font-serif text-xl font-semibold transition-colors ${
                            active ? 'text-slate-900' : 'text-slate-700 group-hover:text-slate-900'
                          }`}
                        >
                          {stage.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {stage.summary}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right Transforming 3D Publication Stage */}
          <div className="lg:col-span-7">
            <TransformingPublicationStage stage={activeStage} prefersReduced={prefersReduced} />
          </div>
        </div>
      </div>
    </section>
  );
}
