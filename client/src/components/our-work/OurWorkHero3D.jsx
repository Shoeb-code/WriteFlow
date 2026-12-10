import { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { useDesktopInteractiveMotion } from '../motion/SpatialPrimitives';

/**
 * Multi-plane 3D studio gallery composition for the Our Work hero:
 * Open central research volume flanked at staggered Z-depths by layered assignment sheets,
 * an angled navy hardcover report, and an editorial monograph card.
 */
export default function OurWorkHero3D() {
  const stageRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothRotateY = useSpring(pointerX, { stiffness: 120, damping: 22 });
  const smoothRotateX = useSpring(pointerY, { stiffness: 120, damping: 22 });

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.5,
  });

  const assignmentY = useTransform(smoothScroll, [0, 1], [0, -28]);
  const centerOpenY = useTransform(smoothScroll, [0, 1], [0, 22]);
  const navyBookY = useTransform(smoothScroll, [0, 1], [0, -36]);
  const magazineCardY = useTransform(smoothScroll, [0, 1], [0, -48]);

  const handlePointerMove = (event) => {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * 5);
    pointerY.set(-ny * 4);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      style={interactive ? { perspective: '1800px' } : undefined}
      className="relative mx-auto w-full max-w-3xl py-4"
    >
      <motion.div
        style={
          interactive
            ? {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="relative"
      >
        {/* Back-Left Layered Assignment Sheet */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: assignmentY, z: -32 } : undefined}
          className="hidden overflow-hidden rounded-sm border border-[#DCD3C4] bg-[#F3EFE8] p-3 shadow-md lg:absolute lg:-left-8 lg:-top-6 lg:block lg:w-44"
        >
          <div className="overflow-hidden rounded-[2px] border border-[#E6DFD3]">
            <img
              src={STUDIO_MEDIA.notebook}
              alt=""
              loading="eager"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A6A56]">
            Notebook · Notes
          </p>
        </motion.div>

        {/* CENTERPIECE: Open Two-Page Research Publication with Stacked Page Thickness */}
        <motion.div
          style={interactive ? { y: centerOpenY, z: 12 } : undefined}
          className="relative mx-auto lg:ml-6 lg:mr-auto lg:w-[80%]"
        >
          {/* Physical Cream Page Thickness */}
          <div
            aria-hidden="true"
            className="absolute -bottom-2.5 left-2 right-2 top-2 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-1 left-1 right-1 top-1 rounded-sm border border-[#DDD4C6] bg-[#F8F5EE]"
          />

          <div className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-[#C8BEAC] bg-white shadow-[0_28px_70px_-28px_rgba(15,23,42,0.3)] sm:grid-cols-12">
            {/* Book Spine Crease */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-7 -translate-x-1/2 bg-gradient-to-r from-transparent via-slate-900/[0.06] to-transparent sm:block"
            />

            <div className="border-b border-[#EFECE6] bg-[#FDFCFA] p-4 sm:col-span-6 sm:border-b-0 sm:border-r sm:p-5">
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#8C7A63]">
                <span>Research Folio</span>
                <span>Sample 01</span>
              </div>
              <div className="mt-3 overflow-hidden rounded-sm border border-[#E6DFD3] bg-[#EFEAE1]">
                <img
                  src={STUDIO_MEDIA.academic}
                  alt="Open academic research paper with analytical bar graphs and brass pen"
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="mt-3 font-mono text-[10px] text-slate-400">
                Fig 1.4 · Comparative Synthesis
              </p>
            </div>

            <div className="flex flex-col justify-between bg-white p-4 sm:col-span-6 sm:p-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-400">
                  <span>Manuscript</span>
                  <span className="text-[#1E3A5F]">Illustrative</span>
                </div>
                <h2 className="mt-3.5 font-serif text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
                  Urban Microclimate &amp; Policy Framework
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Multi-section research typography uniting clean figures, citations, and editorial
                  whitespace.
                </p>
                <div className="mt-4 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-[#EFECE6]" />
                  <div className="h-1.5 w-5/6 rounded-full bg-[#EFECE6]" />
                  <div className="h-1.5 w-2/3 rounded-full bg-[#F3EFE8]" />
                </div>
              </div>
              <p className="mt-4 border-t border-[#EFECE6] pt-2.5 font-mono text-[10px] text-slate-400">
                18 Pages · APA VII
              </p>
            </div>
          </div>
        </motion.div>

        {/* Top-Right Angled Deep-Navy Hardcover Report */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: navyBookY, z: 42, rotateZ: 2.5 } : undefined}
          className="hidden overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] p-3 text-white shadow-[0_24px_48px_-18px_rgba(15,23,42,0.45)] lg:absolute lg:-right-3 lg:-top-9 lg:block lg:w-44"
        >
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#C7B8A1]">
            <span>Executive</span>
            <span>Hardcover</span>
          </div>
          <div className="mt-2 overflow-hidden rounded-[2px] border border-white/15">
            <img
              src={STUDIO_MEDIA.business}
              alt=""
              loading="eager"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <p className="mt-2 font-serif text-xs font-medium text-white">Operations Report</p>
        </motion.div>

        {/* Bottom-Right Floating Editorial Spread Card */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: magazineCardY, z: 58, rotateZ: -1.5 } : undefined}
          className="hidden rounded-sm border border-[#DCD3C4] bg-white p-2.5 shadow-[0_22px_46px_-18px_rgba(15,23,42,0.25)] lg:absolute lg:-bottom-10 lg:right-0 lg:block lg:w-48"
        >
          <div className="overflow-hidden rounded-[2px] border border-[#E6DFD3]">
            <img
              src={STUDIO_MEDIA.projectWork}
              alt=""
              loading="eager"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[#7A6A56]">
            <span>Project Monograph</span>
            <span>36p</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
