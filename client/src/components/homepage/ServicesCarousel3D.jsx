import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { EDITORIAL_EASE } from '../motion/SpatialPrimitives';

const TOTAL_PANELS = 8;
const STEP_DEG = 360 / TOTAL_PANELS; // 45 deg
const MAX_SCROLL_ROTATION_DEG = -STEP_DEG * (TOTAL_PANELS - 1); // 0 -> -315 deg across all 8 items

function getViewportGeometry() {
  if (typeof window === 'undefined') {
    return {
      cardWidth: 620,
      cardHeight: 415,
      radius: 840,
      perspective: 1320,
      isDesktop: true,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;

  // Large desktop (>= 1280px wide & tall enough for full 415px stage + info bar)
  if (width >= 1280 && height >= 800) {
    return {
      cardWidth: 620,
      cardHeight: 415,
      radius: 840,
      perspective: 1320,
      isDesktop: true,
    };
  }

  // Standard laptop / compact desktop (>= 1024px)
  if (width >= 1024) {
    return {
      cardWidth: 510,
      cardHeight: 348,
      radius: 690,
      perspective: 1150,
      isDesktop: true,
    };
  }

  // Tablet (640px - 1023px)
  if (width >= 640) {
    return {
      cardWidth: 420,
      cardHeight: 296,
      radius: 565,
      perspective: 1020,
      isDesktop: false,
    };
  }

  // Mobile (< 640px): large nearly full-width active card
  const mobileWidth = Math.min(width - 40, 340);
  return {
    cardWidth: mobileWidth,
    cardHeight: Math.round(mobileWidth * 0.74),
    radius: Math.round(mobileWidth * 1.34),
    perspective: 900,
    isDesktop: false,
  };
}

function getCircularDistance(indexA, indexB) {
  const diff = Math.abs(indexA - indexB);
  return Math.min(diff, TOTAL_PANELS - diff);
}

/**
 * Large-scale 360-degree CSS 3D Circular Carousel where the active front panel
 * renders at Z=0 (1:1 crisp scale) flanked by recognizable 75-85% scale neighbors.
 */
export default function ServicesCarousel3D({
  services = [],
  scrollTargetRef,
  onRequestService,
}) {
  const prefersReduced = useReducedMotion();
  const [geometry, setGeometry] = useState(getViewportGeometry);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startOffset: 0,
    lastDeltaX: 0,
    draggedDistance: 0,
    axisLocked: null,
  });

  useEffect(() => {
    const onResize = () => setGeometry(getViewportGeometry());
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: scrollTargetRef,
    offset: ['start 64px', 'end end'],
  });

  const scrollAngle = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced || !geometry.isDesktop ? 0 : MAX_SCROLL_ROTATION_DEG]
  );

  const interactionOffset = useMotionValue(0);
  const rawAngle = useMotionValue(0);
  const smoothAngle = useSpring(rawAngle, {
    stiffness: 220,
    damping: 30,
    mass: 0.45,
  });

  useMotionValueEvent(scrollAngle, 'change', (latestScroll) => {
    rawAngle.set(latestScroll + interactionOffset.get());
  });

  useMotionValueEvent(interactionOffset, 'change', (latestOffset) => {
    rawAngle.set(scrollAngle.get() + latestOffset);
  });

  useMotionValueEvent(smoothAngle, 'change', (latestDeg) => {
    const stepIdx = Math.round(-latestDeg / STEP_DEG);
    const normalized = ((stepIdx % TOTAL_PANELS) + TOTAL_PANELS) % TOTAL_PANELS;
    setActiveIndex((prev) => (prev === normalized ? prev : normalized));
  });

  const animateToTotalAngle = (targetTotalAngle) => {
    const targetOffset = targetTotalAngle - scrollAngle.get();
    if (prefersReduced) {
      interactionOffset.set(targetOffset);
      return;
    }
    animate(interactionOffset, targetOffset, {
      duration: 0.42,
      ease: EDITORIAL_EASE,
    });
  };

  const stepBy = (delta) => {
    const currentStep = Math.round(-rawAngle.get() / STEP_DEG);
    animateToTotalAngle(-(currentStep + delta) * STEP_DEG);
  };

  const rotateToIndex = (targetIndex) => {
    const currentStep = Math.round(-rawAngle.get() / STEP_DEG);
    const currentMod = ((currentStep % TOTAL_PANELS) + TOTAL_PANELS) % TOTAL_PANELS;
    const shortestDelta = ((targetIndex - currentMod + 12) % TOTAL_PANELS) - 4;
    animateToTotalAngle(-(currentStep + shortestDelta) * STEP_DEG);
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: interactionOffset.get(),
      lastDeltaX: 0,
      draggedDistance: 0,
      axisLocked: null,
    };
    if (event.pointerType === 'mouse') {
      setIsDragging(true);
    }
  };

  const handlePointerMove = (event) => {
    const state = dragStateRef.current;
    if (!state.active) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.axisLocked) {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
      state.axisLocked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (state.axisLocked === 'y') {
      state.active = false;
      setIsDragging(false);
      return;
    }

    state.lastDeltaX = dx;
    state.draggedDistance = Math.abs(dx);
    const sensitivity = geometry.isDesktop ? 0.28 : 0.42;
    interactionOffset.set(state.startOffset + dx * sensitivity);
  };

  const handlePointerEnd = () => {
    const state = dragStateRef.current;
    if (!state.active) {
      setIsDragging(false);
      return;
    }
    state.active = false;
    setIsDragging(false);

    if (state.draggedDistance > 24 && state.draggedDistance < 90) {
      const startStep = Math.round(-(scrollAngle.get() + state.startOffset) / STEP_DEG);
      const stepDirection = state.lastDeltaX < 0 ? 1 : -1;
      animateToTotalAngle(-(startStep + stepDirection) * STEP_DEG);
    } else if (state.draggedDistance >= 90) {
      const snappedStep = Math.round(-rawAngle.get() / STEP_DEG);
      animateToTotalAngle(-snappedStep * STEP_DEG);
    }
  };

  const activeService = services[activeIndex] || services[0];
  const stageHeight = geometry.cardHeight + 20;

  return (
    <div className="w-full">
      {/* 1. Wide Immersive 3D Circular Stage (90-95% viewport width on desktop) */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="WriteFlow 360-degree writing disciplines showcase"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepBy(-1);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepBy(1);
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        style={{
          height: `${stageHeight}px`,
          perspective: `${geometry.perspective}px`,
          touchAction: 'pan-y',
        }}
        className={`relative mx-auto flex w-full max-w-[1400px] select-none items-center justify-center overflow-hidden px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/40 sm:px-4 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <motion.div
          style={{
            width: `${geometry.cardWidth}px`,
            height: `${geometry.cardHeight}px`,
            transformStyle: 'preserve-3d',
            z: -geometry.radius,
            rotateY: smoothAngle,
          }}
          className="relative will-change-transform"
        >
          {services.slice(0, TOTAL_PANELS).map((service, idx) => {
            const panelAngle = idx * STEP_DEG;
            const distance = getCircularDistance(idx, activeIndex);
            const isFront = distance === 0;
            const targetOpacity =
              distance === 0 ? 1 : distance === 1 ? 0.9 : distance === 2 ? 0.28 : 0.1;

            return (
              <motion.div
                key={service.id}
                onClick={() => {
                  if (dragStateRef.current.draggedDistance > 8) return;
                  if (isFront) {
                    onRequestService(service.workTypeValue);
                  } else {
                    rotateToIndex(idx);
                  }
                }}
                animate={{ opacity: targetOpacity }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                style={{
                  width: `${geometry.cardWidth}px`,
                  height: `${geometry.cardHeight}px`,
                  transform: `rotateY(${panelAngle}deg) translateZ(${geometry.radius}px)`,
                  transformStyle: 'preserve-3d',
                }}
                className="group absolute left-0 top-0 cursor-pointer"
              >
                {/* Outward-facing Studio Card */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className={`flex h-full w-full flex-col overflow-hidden rounded-sm border bg-white transition-shadow duration-300 ${
                    isFront
                      ? 'border-[#1E3A5F]/55 shadow-[0_24px_56px_-22px_rgba(15,23,42,0.28)]'
                      : 'border-[#DFD7CA] shadow-[0_14px_32px_-18px_rgba(15,23,42,0.16)]'
                  }`}
                >
                  <div className="relative flex-1 overflow-hidden bg-[#EFEAE1]">
                    <img
                      src={service.image}
                      alt={service.imageAlt}
                      draggable={false}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex h-11 shrink-0 items-center justify-between border-t border-[#EFECE6] bg-white px-4">
                    <span className="font-serif text-base font-semibold text-slate-900">
                      {service.carouselTitle || service.title}
                    </span>
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-[#7A6A56]">
                      {service.index}
                    </span>
                  </div>
                </div>

                {/* Archival Ivory Reverse Face (blocks rear mirror-text artifacts) */}
                <div
                  aria-hidden="true"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg) translateZ(1px)',
                  }}
                  className="h-full w-full rounded-sm border border-[#E6DFD3] bg-[#F3EFE8]"
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* 2. Dedicated Active Service Info & Stepper Bar Below Carousel */}
      {activeService && (
        <div className="mx-auto mt-3 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#EFECE6] pt-4">
            {/* Stepper Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous writing discipline"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[#CFC5B4] bg-white text-slate-700 transition-colors hover:border-slate-900 hover:text-slate-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5 px-1" role="tablist" aria-label="Select service">
                {services.slice(0, TOTAL_PANELS).map((service, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Show ${service.carouselTitle || service.title}`}
                      onClick={() => rotateToIndex(idx)}
                      className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                        selected ? 'w-6 bg-[#1E3A5F]' : 'w-2 bg-[#CFC5B4] hover:bg-slate-500'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next writing discipline"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[#CFC5B4] bg-white text-slate-700 transition-colors hover:border-slate-900 hover:text-slate-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Compact Editorial Info Strip on Desktop, Stacked on Mobile */}
            <div className="mt-3.5 flex flex-col items-center justify-between gap-4 text-center lg:flex-row lg:items-center lg:text-left">
              <div className="min-h-[60px] max-w-2xl">
                <motion.div
                  key={activeService.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                >
                  <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 lg:justify-start">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1E3A5F]">
                      {activeService.index} / 08 · {activeService.categoryTag}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-slate-900">
                      {activeService.carouselTitle || activeService.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm leading-snug text-slate-600">
                    {activeService.shortLine}
                  </p>
                </motion.div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onRequestService(activeService.workTypeValue)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A5F] sm:text-sm"
                >
                  Request {activeService.carouselTitle || activeService.title}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  to={`/services#${activeService.id}`}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#CFC5B4] bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-900 sm:text-sm"
                >
                  View Details
                </Link>
              </div>
            </div>

            <p className="mt-2 text-center text-xs text-slate-500 lg:text-left">
              <span className="hidden lg:inline">
                Scroll to rotate through all eight disciplines, drag horizontally, or use the
                controls above.
              </span>
              <span className="lg:hidden">
                Swipe left or right on the images above, or tap controls to browse.
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
