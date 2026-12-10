import { PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

const PHILOSOPHY_PRINCIPLES = [
  {
    index: '01',
    title: 'Clarity',
    text: 'Every project starts with understanding the requirements.',
    offsetClass: '',
  },
  {
    index: '02',
    title: 'Quality',
    text: 'We value structured, carefully prepared work.',
    offsetClass: 'lg:mt-14',
  },
  {
    index: '03',
    title: 'Attention to Detail',
    text: 'Small details contribute to a polished final result.',
    offsetClass: '',
  },
  {
    index: '04',
    title: 'Reliability',
    text: 'Clear communication and realistic timelines matter.',
    offsetClass: 'lg:mt-14',
  },
];

export default function AboutPhilosophySection() {
  return (
    <section
      id="our-philosophy"
      aria-labelledby="about-philosophy-heading"
      className="scroll-mt-16 border-b border-[#E6DFD3] bg-[#FAF8F5] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="grid grid-cols-1 gap-6 border-b border-[#DFD7CA] pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                Our Philosophy
              </p>
              <h2
                id="about-philosophy-heading"
                className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.7rem]"
              >
                What We Believe In.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 lg:col-span-5 lg:text-base">
              Good written work relies on patience, careful reading of instructions, and steady
              coordination—never shortcuts.
            </p>
          </div>
        </SpatialReveal>

        {/* Asymmetric Staggered Typographic Principles with Subtle Layered Paper Depth */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-x-12 lg:gap-y-10">
          {PHILOSOPHY_PRINCIPLES.map((item, idx) => (
            <div key={item.index} className={item.offsetClass}>
              <SpatialReveal delay={idx * 70}>
                <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3}>
                  <article className="group relative pl-2 pb-2">
                    {/* Layered Ivory Sheet Behind Principle */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 left-3 right-0 top-2 rounded-sm border border-[#DED5C7] bg-[#F1ECE2] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    />

                    <div className="relative border border-[#D4C9B8] bg-white p-7 transition-colors group-hover:border-[#1E3A5F]/50 sm:p-9">
                      <div className="flex items-center justify-between border-b border-[#EFECE6] pb-4">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#1E3A5F]">
                          Principle {item.index}
                        </span>
                        <span className="h-px w-10 bg-[#CFC5B4] transition-all duration-300 group-hover:w-16 group-hover:bg-[#1E3A5F]" />
                      </div>

                      <h3 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600">
                        {item.text}
                      </p>
                    </div>
                  </article>
                </PerspectiveTiltCard>
              </SpatialReveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
