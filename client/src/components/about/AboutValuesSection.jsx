import { PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

const BRAND_VALUES = [
  {
    code: 'I',
    title: 'Honest Communication',
    text: 'Clear expectations on scope, page estimates, and delivery feasibility before any work is accepted.',
  },
  {
    code: 'II',
    title: 'Respect for Your Brief',
    text: 'Your instructions, references, formatting notes, and preferred language guide every page prepared.',
  },
  {
    code: 'III',
    title: 'Calm Accountability',
    text: 'One reference number, direct coordination, and transparent status updates from submission to completion.',
  },
];

export default function AboutValuesSection() {
  return (
    <section
      aria-labelledby="about-values-heading"
      className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Our Values
            </p>
            <h2
              id="about-values-heading"
              className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]"
            >
              Built on Clear Communication, Not Empty Promises.
            </h2>
          </div>
        </SpatialReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {BRAND_VALUES.map((item, idx) => (
            <SpatialReveal key={item.code} delay={idx * 70}>
              <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3} className="h-full">
                <div className="flex h-full flex-col justify-between rounded-sm border border-[#D4C9B8] bg-white p-7 shadow-xs">
                  <div>
                    <span className="font-serif text-3xl italic text-[#1E3A5F]">{item.code}.</span>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                  <div className="mt-6 h-px w-10 bg-[#DFD7CA]" aria-hidden="true" />
                </div>
              </PerspectiveTiltCard>
            </SpatialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
