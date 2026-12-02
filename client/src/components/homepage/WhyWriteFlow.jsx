import Reveal from './Reveal';

const ADVANTAGES = [
  'Easy request submission.',
  'Multiple writing categories.',
  'Centralized request management.',
  'Direct client-admin communication.',
  'Clear delivery date assignment.',
  'Request progress tracking.',
  'Organized communication history.',
  'Simple and transparent process.',
];

export default function WhyWriteFlow() {
  return (
    <section
      aria-labelledby="why-writeflow-heading"
      className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left Editorial Statement */}
        <div className="lg:col-span-5">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
              Why Choose WriteFlow
            </p>
            <h2
              id="why-writeflow-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.15]"
            >
              A More Organized Writing Experience.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Instead of scattered emails and unclear follow-ups, every brief, reference file,
              status change, and message lives in one dedicated record.
            </p>
          </Reveal>
        </div>

        {/* Right Balanced Typographic Grid */}
        <div className="lg:col-span-7">
          <Reveal delay={80}>
            <div className="grid grid-cols-1 border-t border-[#D8CFC0] sm:grid-cols-2">
              {ADVANTAGES.map((item, idx) => (
                <div
                  key={item}
                  className="flex items-baseline gap-4 border-b border-[#D8CFC0] py-5 sm:odd:pr-8 sm:even:pl-8"
                >
                  <span className="font-mono text-xs font-semibold text-[#8C7A63]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-base font-medium text-slate-900">{item}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
