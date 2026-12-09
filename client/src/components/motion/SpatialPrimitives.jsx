import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function useDesktopInteractiveMotion() {
  const prefersReduced = useReducedMotion();
  const [desktopFinePointer, setDesktopFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const query = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const sync = () => setDesktopFinePointer(Boolean(query.matches));
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return !prefersReduced && desktopFinePointer;
}

/**
 * Hairline scroll progress rule pinned quietly under the viewport top edge.
 */
export function ScrollProgressRule() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] bg-[#1E3A5F]/85"
    />
  );
}

/**
 * Scroll-triggered perspective reveal with GPU-only transforms.
 */
export function SpatialReveal({
  children,
  className = '',
  delay = 0,
  y = 22,
  rotateX = 3,
  amount = 0.16,
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1200px' }}>
      <motion.div
        initial={{ opacity: 0, y, rotateX }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount }}
        transition={{
          duration: 0.65,
          delay: delay / 1000,
          ease: EDITORIAL_EASE,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked vertical parallax image frame; becomes crisp static image on reduced motion.
 */
export function ParallaxFrame({
  src,
  alt,
  className = '',
  imgClassName = 'aspect-[4/3] w-full object-cover',
  loading = 'lazy',
  parallaxOffset = 28,
}) {
  const containerRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-parallaxOffset, parallaxOffset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.02, 1.06]);

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden border border-[#DFD7CA] bg-[#EFEAE1] ${className}`}
    >
      {interactive ? (
        <motion.img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          style={{ y, scale }}
          className={`${imgClassName} will-change-transform`}
        />
      ) : (
        <img src={src} alt={alt} loading={loading} decoding="async" className={imgClassName} />
      )}
    </div>
  );
}

/**
 * Tactile 3D tilt container active only on desktop fine pointers.
 */
export function PerspectiveTiltCard({
  children,
  className = '',
  maxTilt = 3.5,
  hoverLift = -4,
}) {
  const interactive = useDesktopInteractiveMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rotateX, { stiffness: 180, damping: 24 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 180, damping: 24 });

  if (!interactive) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-py * maxTilt * 2);
    rotateY.set(px * maxTilt * 2);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div style={{ perspective: '1400px' }} className="h-full">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ y: hoverLift }}
        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
        style={{
          rotateX: smoothRotateX,
          rotateY: smoothRotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`h-full will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Art-directed multi-plane 3D hero stage combining studio photography and layered editorial sheets.
 * Falls back to a clean static composition on mobile viewports and reduced motion.
 */
export function Hero3DStage({ heroImage, heroAlt }) {
  const stageRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const stageRotateY = useSpring(pointerX, { stiffness: 120, damping: 22 });
  const stageRotateX = useSpring(pointerY, { stiffness: 120, damping: 22 });

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });

  const photoY = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const frontSheetY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const topCardY = useTransform(scrollYProgress, [0, 1], [0, -68]);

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
      className="relative mx-auto w-full max-w-xl lg:max-w-none"
      style={interactive ? { perspective: '1600px' } : undefined}
    >
      <motion.div
        style={
          interactive
            ? {
                rotateX: stageRotateX,
                rotateY: stageRotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="relative py-4 sm:py-6"
      >
        {/* Back Architectural Folio Plane */}
        <div
          aria-hidden="true"
          style={interactive ? { transform: 'translateZ(-36px)' } : undefined}
          className="absolute -bottom-2 -right-2 top-8 left-8 hidden rounded-sm border border-[#DED5C7] bg-[#F1ECE2] lg:block"
        />

        {/* Primary Studio Photograph Plane */}
        <motion.figure
          style={interactive ? { y: photoY, transform: 'translateZ(0px)' } : undefined}
          className="relative overflow-hidden rounded-sm border border-[#DFD7CA] bg-[#EFEAE1] shadow-[0_24px_60px_-22px_rgba(15,23,42,0.22)]"
        >
          <img
            src={heroImage}
            alt={heroAlt}
            loading="eager"
            decoding="sync"
            className="aspect-[4/3] w-full object-cover"
          />
        </motion.figure>

        {/* Foreground Floating Printed Manuscript Sheet (Desktop 3D depth) */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: frontSheetY, transform: 'translateZ(56px)' } : undefined}
          className="mt-4 rounded-sm border border-[#DCD3C4] bg-[#FDFCFA] p-4 shadow-[0_20px_44px_-16px_rgba(15,23,42,0.18)] lg:absolute lg:-bottom-6 lg:-left-8 lg:mt-0 lg:w-64 lg:p-5"
        >
          <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6A56]">
            <span>Folio · 04</span>
            <span>250 wpp</span>
          </div>
          <p className="mt-2.5 font-serif text-sm font-semibold leading-snug text-slate-900">
            Structured Literature Synthesis &amp; Report Draft
          </p>
          <div className="mt-2.5 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-[#ECE6DA]" />
            <div className="h-1.5 w-5/6 rounded-full bg-[#ECE6DA]" />
            <div className="h-1.5 w-2/3 rounded-full bg-[#EFECE6]" />
          </div>
        </motion.div>

        {/* Top-Right Tactile Index Specification Tab (Desktop 3D layer) */}
        <motion.div
          aria-hidden="true"
          style={interactive ? { y: topCardY, transform: 'translateZ(78px)' } : undefined}
          className="hidden rounded-sm border border-[#DFD7CA] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.16)] lg:absolute lg:-right-5 lg:-top-3 lg:block lg:w-52"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1E3A5F]">
            Brief Coordination
          </p>
          <p className="mt-1 text-xs font-medium text-slate-800">
            Academic · Research · Reports · Lab Files
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Scroll-driven 3D document spread: sheets gently unstack and angle in perspective on scroll.
 */
export function ScrollDocumentSpread({ children, className = '' }) {
  const containerRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'center 45%'],
  });

  const leftRotate = useTransform(scrollYProgress, [0, 1], [-3.5, 0]);
  const rightRotate = useTransform(scrollYProgress, [0, 1], [3.5, 0]);
  const spreadY = useTransform(scrollYProgress, [0, 1], [28, 0]);

  return (
    <div ref={containerRef} style={interactive ? { perspective: '1500px' } : undefined} className={className}>
      {typeof children === 'function'
        ? children({ interactive, leftRotate, rightRotate, spreadY })
        : children}
    </div>
  );
}
