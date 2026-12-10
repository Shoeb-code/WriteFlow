import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { SpatialReveal, useDesktopInteractiveMotion } from '../motion/SpatialPrimitives';

const CRAFT_DETAILS = [
  {
    number: '01',
    title: 'Clean page layouts',
    detail: 'Balanced margins and breathable white space built for easy reading.',
  },
  {
    number: '02',
    title: 'Consistent typography',
    detail: 'Unified font hierarchy, clear captions, and tidy line spacing.',
  },
  {
    number: '03',
    title: 'Structured headings',
    detail: 'Numbered sections and logical transitions across every chapter.',
  },
  {
    number: '04',
    title: 'Organized tables',
    detail: 'Data summaries, observation sheets, and comparisons aligned neatly.',
  },
  {
    number: '05',
    title: 'Carefully arranged content',
    detail: 'Every reference, diagram, and paragraph placed with purpose.',
  },
  {
    number: '06',
    title: 'Professional document covers',
    detail: 'Refined title pages and binders tailored to your submission format.',
  },
];

export default function AboutCraftSection() {
  const visualRef = useRef(null);
  const interactive = useDesktopInteractiveMotion();

  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ['start 85%', 'end 20%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 150, damping: 24 });

  const leftPlateY = useTransform(smooth, [0, 1], [16, -20]);
  const rightPlateY = useTransform(smooth, [0, 1], [34, -30]);

  return (
    <section
      aria-labelledby="about-craft-heading"
      className="border-b border-[#E6DFD3] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left: Six Honest Craft Details */}
        <div className="lg:col-span-6">
          <SpatialReveal>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Quality &amp; Craftsmanship
            </p>
            <h2
              id="about-craft-heading"
              className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]"
            >
              Details Make the Difference.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              What makes a document feel effortless to read is rarely one single thing—it is the
              care shown across every margin, heading, and table.
            </p>

            <div className="mt-9 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[#E6DFD3] pt-7 sm:grid-cols-2">
              {CRAFT_DETAILS.map((item) => (
                <div key={item.number} className="border-b border-[#EFECE6] pb-4">
                  <span className="font-mono text-[10px] font-semibold text-[#1E3A5F]">
                    {item.number}
                  </span>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </SpatialReveal>
        </div>

        {/* Right: Oversized Close-Up Layered 3D Publication Plates */}
        <div ref={visualRef} className="lg:col-span-6">
          <div className="relative space-y-6 sm:pb-16">
            <motion.figure
              style={interactive ? { y: leftPlateY } : undefined}
              className="overflow-hidden rounded-sm border border-[#D4C9B8] bg-[#FAF8F5] p-3 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)]"
            >
              <img
                src={STUDIO_MEDIA.business}
                alt="Close-up of professionally formatted hardcover corporate report and balanced financial tables"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded-[2px] object-cover"
              />
            </motion.figure>

            <motion.div
              style={interactive ? { y: rightPlateY } : undefined}
              className="rounded-sm border border-[#CFC5B4] bg-white p-3 shadow-[0_26px_58px_-22px_rgba(15,23,42,0.25)] sm:absolute sm:bottom-0 sm:right-4 sm:w-72"
            >
              <img
                src={STUDIO_MEDIA.technical}
                alt="Close-up of clean technical diagram layout and typography rules"
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full rounded-[2px] object-cover"
              />
              <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A6A56]">
                <span>Margins · Typography</span>
                <span>Detail Plate</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
