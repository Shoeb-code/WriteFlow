import { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { useDesktopInteractiveMotion } from '../motion/SpatialPrimitives';

/**
 * Multi-plane 3D desk flatlay & floating notebook/monograph composition
 * distinct from Home, Pricing, and Our Work heroes.
 */
export default function AboutHero3D() {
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

  const workspaceY = useTransform(smoothScroll, [0, 1], [0, 24]);
  const notebookY = useTransform(smoothScroll, [0, 1], [0, -34]);
  const coverStackY = useTransform(smoothScroll, [0, 1], [0, -44]);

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
      style={interactive ? { perspective: '1700px' } : undefined}
      className="relative mx-auto w-full max-w-2xl py-4"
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
        {/* Back Cream Archival Folio Plate */}
        <div
          aria-hidden="true"
          style={interactive ? { transform: 'translateZ(-28px)' } : undefined}
          className="absolute -bottom-3 -left-3 right-6 top-6 hidden rounded-sm border border-[#DED5C7] bg-[#F1ECE2] lg:block"
        />

        {/* Primary Sunlit Studio Workspace Frame */}
        <motion.figure
          style={interactive ? { y: workspaceY, z: 0 } : undefined}
          className="relative overflow-hidden rounded-sm border border-[#D4C9B8] bg-[#EFEAE1] shadow-[0_28px_70px_-28px_rgba(15,23,42,0.28)]"
        >
          <img
            src={STUDIO_MEDIA.hero}
            alt="WriteFlow editorial workspace with laptop, open cloth-bound notebook, and printed draft sheets"
            loading="eager"
            decoding="sync"
            className="aspect-[4/3] w-full object-cover"
          />
        </motion.figure>

        {/* Foreground Left Open Notebook Plate */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: notebookY, z: 42 } : undefined}
          className="mt-4 rounded-sm border border-[#D4C9B8] bg-white p-3 shadow-[0_22px_48px_-18px_rgba(15,23,42,0.22)] lg:absolute lg:-bottom-7 lg:-left-8 lg:mt-0 lg:w-56"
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
          <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A6A56]">
            <span>Editorial Notes</span>
            <span>Studio Craft</span>
          </div>
        </motion.div>

        {/* Top-Right Layered Publication Covers + Minimalist Studio Pen */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: coverStackY, z: 58, rotateZ: 2.5 } : undefined}
          className="hidden lg:absolute lg:-right-5 lg:-top-6 lg:block lg:w-48"
        >
          {/* Rear Cream Sheet */}
          <div className="absolute -bottom-2 left-2 right-0 top-2 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]" />
          <div className="relative overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] p-3.5 text-white shadow-[0_24px_50px_-20px_rgba(15,23,42,0.45)]">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#C7B8A1]">
              <span>Edition</span>
              <span>WriteFlow</span>
            </div>
            <div className="mt-2.5 overflow-hidden rounded-[2px] border border-white/15">
              <img
                src={STUDIO_MEDIA.business}
                alt=""
                loading="eager"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <p className="mt-2 font-serif text-xs font-medium text-white">
              Structured Writing Studio
            </p>
          </div>

          {/* Sculpted Brass & Navy Pen Accent */}
          <div className="absolute -left-3 -bottom-4 flex h-16 w-2 -rotate-[28deg] flex-col items-center rounded-full shadow-md">
            <div className="h-3 w-2 rounded-t-full bg-[#C7B8A1]" />
            <div className="w-2 flex-1 bg-[#132238]" />
            <div className="h-2 w-0 border-l-[4px] border-r-[4px] border-t-[7px] border-l-transparent border-r-transparent border-t-[#C7B8A1]" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
