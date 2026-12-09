import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import {
  EDITORIAL_EASE,
  PerspectiveTiltCard,
  useDesktopInteractiveMotion,
} from '../motion/SpatialPrimitives';

/**
 * Act I Hero Composition:
 * Asymmetric 3D publishing studio stage featuring an unfolding open research spread,
 * an angled navy hardcover report with paper thickness, and a floating assignment sheet.
 */
export function PublicationHeroStage() {
  const stageRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start 85%', 'end 25%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.6,
  });

  // Left & right open pages unfold gently from angled fold into crisp open spread
  const leftWingRotateY = useTransform(smoothProgress, [0, 0.55, 1], [14, 3, 2]);
  const rightWingRotateY = useTransform(smoothProgress, [0, 0.55, 1], [-18, -3, -2]);
  const underSheetY = useTransform(smoothProgress, [0, 1], [24, -18]);
  const underSheetRotate = useTransform(smoothProgress, [0, 1], [-2.5, 1.5]);

  // Supporting angled monograph & assignment folio float at different speeds
  const navyBookY = useTransform(smoothProgress, [0, 1], [32, -24]);
  const navyBookRotateY = useTransform(smoothProgress, [0, 1], [-12, -5]);
  const floatingSheetY = useTransform(smoothProgress, [0, 1], [48, -36]);

  return (
    <div
      ref={stageRef}
      style={interactive ? { perspective: '1800px' } : undefined}
      className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10"
    >
      {/* MAIN CENTERPIECE: Open 3D Two-Page Research Publication */}
      <div className="lg:col-span-8">
        <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3}>
          <div className="relative mx-auto max-w-4xl">
            {/* Layered Under-Sheet Peeking Out on Scroll */}
            <motion.div
              aria-hidden="true"
              style={
                interactive
                  ? { y: underSheetY, rotateZ: underSheetRotate, transform: 'translateZ(-28px)' }
                  : undefined
              }
              className="absolute -bottom-3 left-5 right-6 top-5 hidden rounded-sm border border-[#DCD3C4] bg-[#F3EFE8] shadow-md lg:block"
            />

            {/* Book Thickness / Stacked Cream Page Edges */}
            <div
              aria-hidden="true"
              className="absolute -bottom-2 left-2 right-2 top-2 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-1 left-1 right-1 top-1 rounded-sm border border-[#DDD4C6] bg-[#F7F4EE]"
            />

            {/* Open Dual-Page Linen Book Body */}
            <div
              style={interactive ? { transformStyle: 'preserve-3d' } : undefined}
              className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-[#C8BEAC] bg-white shadow-[0_28px_70px_-28px_rgba(15,23,42,0.28)] sm:grid-cols-12"
            >
              {/* Center Book Spine Shadow Crease */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-slate-900/[0.06] to-transparent sm:block"
              />

              {/* Left Folio Wing: Photographic Research Plate */}
              <motion.div
                style={
                  interactive
                    ? { rotateY: leftWingRotateY, transformOrigin: 'right center' }
                    : undefined
                }
                className="flex flex-col justify-between border-b border-[#EFECE6] bg-[#FDFCFA] p-5 sm:col-span-6 sm:border-b-0 sm:border-r sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#8C7A63]">
                    <span>Fol. 01 · Research Papers</span>
                    <span>APA / VII</span>
                  </div>
                  <div className="mt-3.5 overflow-hidden rounded-sm border border-[#E6DFD3] bg-[#EFEAE1]">
                    <img
                      src={STUDIO_MEDIA.academic}
                      alt="Open academic research paper with analytical graphs and notebook"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EFECE6] pt-3 text-[11px] text-slate-500">
                  <span>Fig 2.1 · Comparative Synthesis</span>
                  <span className="font-mono">pp. 14–15</span>
                </div>
              </motion.div>

              {/* Right Folio Wing: Real Editorial Typography Layout */}
              <motion.div
                style={
                  interactive
                    ? { rotateY: rightWingRotateY, transformOrigin: 'left center' }
                    : undefined
                }
                className="flex flex-col justify-between bg-white p-5 sm:col-span-6 sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400">
                    <span>Section IV · Manuscript</span>
                    <span className="rounded-sm bg-[#FAF8F5] px-2 py-0.5 text-[#7A6A56]">
                      Illustrative Sample
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-slate-900 sm:text-2xl">
                    Urban Microclimate &amp; Policy Framework Synthesis
                  </h3>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    <strong className="font-semibold text-slate-900">Abstract —</strong> Structured
                    multi-chapter research formatting pairing analytical data figures, numbered
                    subsections, and disciplined citation styling.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#F1EDE5] py-3.5 text-[11px]">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#8C7A63]">01 · Scope</span>
                      <p className="mt-0.5 font-medium text-slate-800">Literature Review</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#8C7A63]">02 · Audit</span>
                      <p className="mt-0.5 font-medium text-slate-800">Citations Index</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-medium text-[#1E3A5F]">Research Work Specimen</span>
                  <span className="font-mono">18 Pages</span>
                </div>
              </motion.div>
            </div>
          </div>
        </PerspectiveTiltCard>
      </div>

      {/* SUPPORTING RIGHT ASYMMETRIC LAYERED PUBLICATIONS */}
      <div className="space-y-6 lg:col-span-4">
        {/* Closed Angled Hardcover Report with Real Book Spine & Cream Page Edges */}
        <motion.div style={interactive ? { y: navyBookY, rotateY: navyBookRotateY } : undefined}>
          <PerspectiveTiltCard maxTilt={3} hoverLift={-3}>
            <div className="relative pl-2 pb-2">
              {/* Cream Page Block Depth Under Navy Cover */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-3 right-0 top-2 rounded-sm border border-[#D4C9B8] bg-[#F2ECE0]"
              />
              <div className="relative overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] p-6 text-white shadow-[0_24px_54px_-22px_rgba(15,23,42,0.42)]">
                {/* Left Hardcover Spine Groove */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-3 w-px bg-white/15"
                />

                <div className="pl-3">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#C7B8A1]">
                    <span>Professional Reports</span>
                    <span>Sample 02</span>
                  </div>

                  <h4 className="mt-4 font-serif text-xl font-semibold leading-snug text-white">
                    Regional Operations &amp; Executive Brief
                  </h4>

                  <div className="mt-4 overflow-hidden rounded-sm border border-white/15">
                    <img
                      src={STUDIO_MEDIA.business}
                      alt="Hardcover corporate report and clean financial charts on wooden desk"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-300">
                    <span>Executive Hardcover</span>
                    <span className="font-mono text-[#C7B8A1]">14 Pages</span>
                  </div>
                </div>
              </div>
            </div>
          </PerspectiveTiltCard>
        </motion.div>

        {/* Floating Paper Sheet: Assignment Typography Specimen */}
        <motion.div
          style={interactive ? { y: floatingSheetY } : undefined}
          className="lg:-ml-8"
        >
          <PerspectiveTiltCard maxTilt={2.5} hoverLift={-2}>
            <div className="rounded-sm border border-[#DCD3C4] bg-[#FDFCFA] p-5 shadow-[0_20px_44px_-20px_rgba(15,23,42,0.18)]">
              <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#8C7A63]">
                <span>Academic Assignments</span>
                <span>Sheet 03</span>
              </div>
              <p className="mt-3 font-serif text-base font-semibold text-slate-900">
                Structured Coursework &amp; Critical Analysis
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Clean margin rules, clear numbered arguments, and bibliography hierarchy ready for
                digital or print hand-in.
              </p>
            </div>
          </PerspectiveTiltCard>
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Act II Stacked Project Monograph Trio that subtly fans apart on scroll.
 */
export function ProjectStackMockup() {
  const stackRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start 85%', 'end 40%'],
  });

  const backSheetRotate = useTransform(scrollYProgress, [0, 1], [-4.5, -1.2]);
  const midSheetRotate = useTransform(scrollYProgress, [0, 1], [3.5, 1]);
  const frontY = useTransform(scrollYProgress, [0, 1], [16, 0]);

  return (
    <div ref={stackRef} className="relative pt-4 pb-3">
      {/* Bottom Stacked Monograph Sheet */}
      <motion.div
        aria-hidden="true"
        style={interactive ? { rotateZ: backSheetRotate } : undefined}
        className="absolute inset-x-4 bottom-0 top-8 hidden rounded-sm border border-[#D4C9B8] bg-[#EDE7DC] sm:block"
      />
      {/* Middle Stacked Monograph Sheet */}
      <motion.div
        aria-hidden="true"
        style={interactive ? { rotateZ: midSheetRotate } : undefined}
        className="absolute inset-x-2 bottom-1 top-6 hidden rounded-sm border border-[#DCD3C4] bg-[#F7F4EE] sm:block"
      />

      {/* Top Featured Bound Project Monograph */}
      <motion.article
        style={interactive ? { y: frontY } : undefined}
        className="relative"
      >
        <PerspectiveTiltCard maxTilt={2.5} hoverLift={-3}>
          <div className="overflow-hidden rounded-sm border border-[#D4C9B8] bg-white p-5 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#8C7A63]">
              <span>Project Reports · Bound Stack</span>
              <span className="rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] px-2 py-0.5 text-slate-600">
                Illustrative Sample
              </span>
            </div>

            <div className="overflow-hidden rounded-sm border border-[#E6DFD3] bg-[#EFEAE1]">
              <img
                src={STUDIO_MEDIA.projectWork}
                alt="Linen-bound final project monograph and fanned report sheets beside laptop"
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-slate-900">
                  Final-Year Capstone &amp; Project Synopsis
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Title page, certificate index, chapter flow, and cleanly bound appendices.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500">36 Pages</span>
            </div>
          </div>
        </PerspectiveTiltCard>
      </motion.article>
    </div>
  );
}

/**
 * Editorial Magazine Spread framing left-hand lifestyle photography with right-hand serif column.
 */
export function EditorialMagazineSpread() {
  const spreadRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: spreadRef,
    offset: ['start 88%', 'end 40%'],
  });
  const spreadY = useTransform(scrollYProgress, [0, 1], [22, -10]);

  return (
    <motion.article
      ref={spreadRef}
      style={interactive ? { y: spreadY } : undefined}
      transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
    >
      <PerspectiveTiltCard maxTilt={2} hoverLift={-3}>
        <div className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-[#D4C9B8] bg-white shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] sm:grid-cols-12">
          {/* Center Magazine Spine Gutter */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-6 -translate-x-1/2 bg-gradient-to-r from-transparent via-slate-900/[0.06] to-transparent sm:block"
          />

          <div className="bg-[#EFEAE1] sm:col-span-6">
            <img
              src={STUDIO_MEDIA.article}
              alt="Editorial writer working on long-form article draft beside notebook and ceramic cup"
              loading="lazy"
              decoding="async"
              className="h-full min-h-[240px] w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between bg-[#FDFCFA] p-6 sm:col-span-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#8C7A63]">
                <span>Editorial Articles</span>
                <span>Issue 06</span>
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug text-slate-900">
                Long-Form Essays &amp; Magazine Features
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Measured narrative pacing, subhead hierarchy, and clear pull-out blocks crafted for
                blogs, publications, and educational briefs.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#EFECE6] pt-3.5 text-xs text-slate-500">
              <span>Editorial Feature Layout</span>
              <span className="font-mono text-[11px]">Illustrative Sample</span>
            </div>
          </div>
        </div>
      </PerspectiveTiltCard>
    </motion.article>
  );
}
