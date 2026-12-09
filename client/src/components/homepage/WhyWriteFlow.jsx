import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, SpatialReveal } from '../motion/SpatialPrimitives';

const PILLARS = [
  {
    number: '01',
    title: 'Clear communication',
    note: 'Direct phone, WhatsApp, and verified email coordination without middlemen.',
  },
  {
    number: '02',
    title: 'Quality-focused work',
    note: 'Clean page layout, coherent structure, and readable presentation.',
  },
  {
    number: '03',
    title: 'Personalized assistance',
    note: 'Tailored around your exact syllabus, topic, format, and reference files.',
  },
  {
    number: '04',
    title: 'Reliable delivery',
    note: 'Every request receives an admin-reviewed timeline before work starts.',
  },
];

export default function WhyWriteFlow() {
  return (
    <section
      aria-labelledby="why-writeflow-heading"
      className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left Studio Photography with Scroll Parallax */}
        <div className="lg:col-span-6">
          <SpatialReveal>
            <ParallaxFrame
              src={STUDIO_MEDIA.technical}
              alt="Clean technical documentation layouts with structured diagrams next to a laptop in natural light"
              className="rounded-sm shadow-[0_24px_60px_-28px_rgba(15,23,42,0.2)]"
              imgClassName="aspect-[4/3] w-full object-cover"
            />
          </SpatialReveal>
        </div>

        {/* Right Editorial Principles */}
        <div className="lg:col-span-6">
          <SpatialReveal delay={80}>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Why WriteFlow
            </p>
            <h2
              id="why-writeflow-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.12]"
            >
              Calm Precision From Brief to Final Page.
            </h2>

            <div className="mt-10 divide-y divide-[#DED5C7] border-y border-[#DED5C7]">
              {PILLARS.map((item) => (
                <div key={item.number} className="grid grid-cols-12 items-baseline gap-4 py-5">
                  <span className="col-span-2 font-mono text-xs font-semibold text-[#8C7A63]">
                    {item.number}
                  </span>
                  <div className="col-span-10">
                    <h3 className="font-serif text-xl font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{item.note}</p>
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
