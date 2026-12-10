import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { SpatialReveal, useDesktopInteractiveMotion } from '../motion/SpatialPrimitives';

const PLATFORM_PILLARS = [
  {
    number: '01',
    title: 'A Clear Starting Point',
    description:
      'Clients can share their topic, category, page count, reference files, and instructions directly without setting up accounts.',
  },
  {
    number: '02',
    title: 'A Structured Process',
    description:
      'Every request follows a calm, organized workflow—from individual brief review and timeline assignment to final preparation.',
  },
  {
    number: '03',
    title: 'A Connected Experience',
    description:
      'Verified contact details and request reference IDs keep status updates and communication organized in one dedicated record.',
  },
];

export default function AboutStorySection() {
  const mediaRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: mediaRef,
    offset: ['start 85%', 'end 20%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  const mainPhotoY = useTransform(smooth, [0, 1], [18, -16]);
  const overlayPhotoY = useTransform(smooth, [0, 1], [36, -28]);

  return (
    <section
      aria-labelledby="about-story-heading"
      className="border-b border-[#E6DFD3] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left Layered Dual-Photo Composition */}
        <div ref={mediaRef} className="lg:col-span-6">
          <div className="relative pb-10 sm:pr-10">
            <motion.figure
              style={interactive ? { y: mainPhotoY } : undefined}
              className="overflow-hidden rounded-sm border border-[#D4C9B8] bg-[#EFEAE1] shadow-[0_24px_60px_-28px_rgba(15,23,42,0.2)]"
            >
              <img
                src={STUDIO_MEDIA.article}
                alt="Writer drafting structured editorial pages on laptop beside notebook and coffee"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </motion.figure>

            {/* Layered Second Publication Specimen Offset Lower-Right */}
            <motion.div
              style={interactive ? { y: overlayPhotoY } : undefined}
              className="mt-4 rounded-sm border border-[#CFC5B4] bg-[#FAF8F5] p-3 shadow-[0_24px_54px_-22px_rgba(15,23,42,0.24)] sm:absolute sm:bottom-0 sm:right-0 sm:mt-0 sm:w-64"
            >
              <div className="overflow-hidden rounded-[2px] border border-[#E6DFD3]">
                <img
                  src={STUDIO_MEDIA.projectWork}
                  alt="Linen-bound monograph and printed pages on oak table"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A6A56]">
                Brief to Finished Page
              </p>
            </motion.div>
          </div>
        </div>

        {/* Right Editorial Narrative */}
        <div className="lg:col-span-6">
          <SpatialReveal>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Our Story
            </p>
            <h2
              id="about-story-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.12]"
            >
              Built Around the Work That Matters.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              WriteFlow was built to make academic, research, technical, and editorial writing
              requests clearer from the very first step—turning scattered messages and uncertain
              follow-ups into one structured brief workflow.
            </p>

            <div className="mt-9 divide-y divide-[#E6DFD3] border-y border-[#E6DFD3]">
              {PLATFORM_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4"
                >
                  <span className="font-mono text-xs font-semibold text-[#8C7A63] sm:col-span-2 sm:pt-1">
                    {pillar.number}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-serif text-xl font-semibold text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </SpatialReveal>
        </div>
      </div>
    </section>
  );
}
