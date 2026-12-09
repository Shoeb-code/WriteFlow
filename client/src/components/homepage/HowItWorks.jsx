import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  PerspectiveTiltCard,
  SpatialReveal,
  useDesktopInteractiveMotion,
} from '../motion/SpatialPrimitives';
import {
  BriefSubmissionObject3D,
  FinalDeliveryObject3D,
  ReviewInspectionObject3D,
  WritingCreationObject3D,
} from './WorkflowStageObjects3D';

const WORKFLOW_STAGES = [
  {
    number: '01',
    title: 'Share Requirements',
    description: 'Category, pages, notes, and files.',
    VisualComponent: BriefSubmissionObject3D,
    liftRange: [12, -10],
  },
  {
    number: '02',
    title: 'We Review',
    description: 'Scope checked and timeline confirmed.',
    VisualComponent: ReviewInspectionObject3D,
    liftRange: [16, -12],
  },
  {
    number: '03',
    title: 'We Create',
    description: 'Structured writing built to brief.',
    VisualComponent: WritingCreationObject3D,
    liftRange: [14, -12],
  },
  {
    number: '04',
    title: 'Delivered',
    description: 'Ready on your confirmed schedule.',
    VisualComponent: FinalDeliveryObject3D,
    liftRange: [12, -10],
  },
];

function WorkflowStageItem({ stage, index, scrollYProgress, interactive }) {
  const { VisualComponent } = stage;
  const start = index * 0.14;
  const end = Math.min(start + 0.48, 1);

  const stageY = useTransform(scrollYProgress, [start, end], [24, 0]);
  const layerLift = useTransform(scrollYProgress, [start, 1], stage.liftRange);

  return (
    <motion.li
      style={interactive ? { y: stageY } : undefined}
      className="relative flex flex-col items-center text-center lg:items-start lg:text-left"
    >
      {/* Pedestal Node on the Horizontal Pathway */}
      <div className="relative z-10 mb-5 flex items-center gap-3">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CFC5B4] bg-[#FAF8F5] font-mono text-xs font-semibold text-[#1E3A5F] shadow-xs">
          {stage.number}
        </span>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8C7A63] lg:hidden">
          Stage {stage.number}
        </span>
      </div>

      {/* 3D Sculptural Stage Surface */}
      <div className="w-full">
        <PerspectiveTiltCard maxTilt={3.2} hoverLift={-3}>
          <div className="rounded-sm border border-[#E8E1D5] bg-[#FAF8F5]/75 px-3 py-4 transition-colors hover:border-[#CFC5B4] hover:bg-[#FAF8F5]">
            <VisualComponent layerLift={layerLift} interactive={interactive} />
          </div>
        </PerspectiveTiltCard>
      </div>

      {/* Clean Editorial Title & Description Outside 3D Space */}
      <div className="mt-5 max-w-xs px-1">
        <h3 className="font-serif text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {stage.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{stage.description}</p>
      </div>
    </motion.li>
  );
}

export default function HowItWorks() {
  const sectionRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 82%', 'center 38%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.5,
  });

  const pathScaleX = useTransform(smoothProgress, [0.05, 0.85], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-16 border-b border-[#E6DFD3] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              HOW IT WORKS
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem]"
            >
              Four Deliberate Steps.
            </h2>
          </div>
        </SpatialReveal>

        {/* Continuous Connected 3D Workflow Journey */}
        <div className="relative mt-14 sm:mt-16">
          {/* Desktop Continuous Pathway Base + Scroll-Animated Active Line */}
          <div
            aria-hidden="true"
            className="absolute left-4 right-4 top-[18px] hidden h-px bg-[#E6DFD3] lg:block"
          />
          {interactive && (
            <motion.div
              aria-hidden="true"
              style={{ scaleX: pathScaleX, transformOrigin: '0% 50%' }}
              className="absolute left-4 right-4 top-[18px] hidden h-[1.5px] bg-[#1E3A5F]/70 lg:block"
            />
          )}

          <ol className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {WORKFLOW_STAGES.map((stage, index) => (
              <WorkflowStageItem
                key={stage.number}
                stage={stage}
                index={index}
                scrollYProgress={smoothProgress}
                interactive={interactive}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
