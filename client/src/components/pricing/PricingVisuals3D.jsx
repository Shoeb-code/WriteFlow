import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import {
  PerspectiveTiltCard,
  useDesktopInteractiveMotion,
} from '../motion/SpatialPrimitives';

/**
 * Compact 3D studio desk composition for the Pricing Hero featuring
 * a navy hardcover report, layered academic pages, and a dynamic starting-rate card.
 */
export function PricingHeroStage3D({ minRate = null, wordsPerPage = 250 }) {
  const stageRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.5,
  });

  const backPlateY = useTransform(smoothProgress, [0, 1], [-14, 18]);
  const frontSheetY = useTransform(smoothProgress, [0, 1], [18, -22]);
  const rateCardY = useTransform(smoothProgress, [0, 1], [24, -26]);

  return (
    <div
      ref={stageRef}
      style={interactive ? { perspective: '1600px' } : undefined}
      className="relative mx-auto w-full max-w-2xl py-2"
    >
      <PerspectiveTiltCard maxTilt={2.4} hoverLift={-3}>
        <div
          style={interactive ? { transformStyle: 'preserve-3d' } : undefined}
          className="relative grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center"
        >
          {/* Rear Layered Research Sheet */}
          <motion.div
            aria-hidden="true"
            style={interactive ? { y: backPlateY, z: -26 } : undefined}
            className="hidden overflow-hidden rounded-sm border border-[#D4C9B8] bg-[#F3EFE8] p-3 shadow-md sm:col-span-5 sm:block"
          >
            <div className="overflow-hidden rounded-[2px] border border-[#DFD7CA]">
              <img
                src={STUDIO_MEDIA.academic}
                alt=""
                loading="eager"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#8C7A63]">
              <span>Research Folio</span>
              <span>Formatted</span>
            </div>
          </motion.div>

          {/* Centerpiece Angled Navy Hardcover Publication */}
          <div
            style={interactive ? { transform: 'translateZ(14px)' } : undefined}
            className="relative sm:col-span-7 sm:-ml-6"
          >
            {/* Cream Stacked Page Edges Under Cover */}
            <div
              aria-hidden="true"
              className="absolute -bottom-2 left-2 right-1 top-2 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-1 left-1 right-0.5 top-1 rounded-sm border border-[#DDD4C6] bg-[#F7F4EE]"
            />

            <div className="relative overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] p-5 text-white shadow-[0_26px_60px_-24px_rgba(15,23,42,0.42)]">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-3 w-px bg-white/15"
              />
              <div className="pl-2">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#C7B8A1]">
                  <span>Studio Edition</span>
                  <span>Hardcover &amp; Digital</span>
                </div>
                <div className="mt-3 overflow-hidden rounded-[2px] border border-white/15">
                  <img
                    src={STUDIO_MEDIA.business}
                    alt="Bound corporate report and printed research brief on oak desk"
                    loading="eager"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs text-slate-300">
                  <span className="font-serif text-sm font-medium text-white">
                    Structured Briefs &amp; Reports
                  </span>
                  <span className="font-mono text-[10px] text-[#C7B8A1]">Illustrative</span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Foreground Notebook Inset */}
          <motion.div
            aria-hidden="true"
            style={interactive ? { y: frontSheetY, z: 42 } : undefined}
            className="hidden rounded-sm border border-[#CFC5B4] bg-[#FDFCFA] p-3 shadow-[0_18px_38px_-16px_rgba(15,23,42,0.22)] lg:absolute lg:-bottom-5 lg:left-6 lg:block lg:w-52"
          >
            <div className="overflow-hidden rounded-[2px] border border-[#E6DFD3]">
              <img
                src={STUDIO_MEDIA.notebook}
                alt=""
                loading="eager"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A6A56]">
              ~{wordsPerPage} Words / Page Standard
            </p>
          </motion.div>

          {/* Floating Dynamic Starting-Rate Pill (Uses live CMS minRate) */}
          {minRate !== null && (
            <motion.div
              style={interactive ? { y: rateCardY, z: 58 } : undefined}
              className="rounded-sm border border-[#DFD7CA] bg-white px-4 py-3 shadow-[0_18px_40px_-16px_rgba(15,23,42,0.2)] sm:absolute sm:-top-4 sm:right-2 sm:w-48"
            >
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#1E3A5F]">
                Per-Page Plans
              </p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="font-serif text-2xl font-semibold text-slate-900">
                  From ₹{minRate}
                </span>
                <span className="text-xs text-slate-500">/ page</span>
              </div>
            </motion.div>
          )}
        </div>
      </PerspectiveTiltCard>
    </div>
  );
}

/**
 * Subtle physical 3D publication header artwork tailored to each pricing tier.
 * Differentiates Basic, Standard, and Premium visually using restrained ivory/navy paper depth.
 */
export function PlanTierSpecimen({ variant = 'basic' }) {
  if (variant === 'standard') {
    return (
      <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-sm border border-[#1E3A5F]/20 bg-[#F4F6F9] px-4">
        <div
          aria-hidden="true"
          className="relative grid h-20 w-44 grid-cols-2 overflow-hidden rounded-sm border border-[#1E3A5F]/35 bg-white shadow-[0_12px_26px_-14px_rgba(15,23,42,0.28)]"
        >
          <div className="border-r border-[#E6DFD3] p-1.5">
            <img
              src={STUDIO_MEDIA.academic}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-[1px] object-cover"
            />
          </div>
          <div className="flex flex-col justify-between p-2">
            <div className="space-y-1">
              <div className="h-1.5 w-4/5 rounded-sm bg-[#1E3A5F]" />
              <div className="h-1 w-full rounded-full bg-[#DCE2EB]" />
              <div className="h-1 w-3/4 rounded-full bg-[#DCE2EB]" />
            </div>
            <span className="font-mono text-[8px] uppercase tracking-wider text-[#1E3A5F]">
              Enhanced
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'premium') {
    return (
      <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-sm border border-[#D4C9B8] bg-[#EFEAE1] px-4">
        <div aria-hidden="true" className="relative h-20 w-40">
          <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-sm border border-[#C8BEAC] bg-[#E5DEC9]" />
          <div className="absolute inset-0 translate-x-0.5 translate-y-0.5 rounded-sm border border-[#D4C9B8] bg-[#F8F5EE]" />
          <div className="relative grid h-full w-full grid-cols-12 overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] text-white shadow-[0_14px_28px_-14px_rgba(15,23,42,0.4)]">
            <div className="col-span-7 flex flex-col justify-between p-2.5">
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#C7B8A1]">
                Edition
              </span>
              <div className="h-px w-8 bg-[#C7B8A1]/70" />
              <span className="font-serif text-[11px] font-medium text-white">Dedicated</span>
            </div>
            <div className="col-span-5 p-1.5">
              <img
                src={STUDIO_MEDIA.projectWork}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full rounded-[1px] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Basic minimal layered brief sheets
  return (
    <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-4">
      <div aria-hidden="true" className="relative h-20 w-40">
        <div className="absolute inset-0 -rotate-2 rounded-sm border border-[#DCD3C4] bg-[#EFEAE1]" />
        <div className="relative flex h-full w-full items-center gap-2.5 rounded-sm border border-[#CFC5B4] bg-white p-2.5 shadow-xs">
          <img
            src={STUDIO_MEDIA.notebook}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-14 shrink-0 rounded-[1px] object-cover"
          />
          <div className="flex-1 space-y-1.5">
            <div className="h-1.5 w-3/4 rounded-sm bg-slate-800/80" />
            <div className="h-1 w-full rounded-full bg-[#ECE6DA]" />
            <div className="h-1 w-2/3 rounded-full bg-[#ECE6DA]" />
          </div>
        </div>
      </div>
    </div>
  );
}
