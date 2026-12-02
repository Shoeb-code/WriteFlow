import Reveal from './Reveal';

const STEPS = [
  {
    number: '01',
    title: 'Tell Us What You Need',
    description: 'Create an account and submit your writing requirements.',
  },
  {
    number: '02',
    title: 'We Review Your Request',
    description: 'The admin reviews your requirements and clarifies any missing information.',
  },
  {
    number: '03',
    title: 'Confirm Your Timeline',
    description: 'Receive confirmation of your request and an assigned delivery date.',
  },
  {
    number: '04',
    title: 'Stay Updated',
    description: 'Track your request and communicate with the admin through your dashboard.',
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
              How WriteFlow Works
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              From Your First Idea to the Final Delivery.
            </h2>
          </div>

          <div className="relative mt-14">
            {/* Horizontal connecting rule on desktop */}
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 top-5 hidden h-px bg-[#D8CFC0] lg:block"
            />

            <ol className="relative grid grid-cols-1 gap-8 border-l border-[#D8CFC0] pl-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:border-l-0 lg:pl-0">
              {STEPS.map((step) => (
                <li key={step.number} className="relative lg:pt-10">
                  {/* Step Number Marker */}
                  <span className="absolute -left-[35px] top-0 flex h-10 w-10 items-center justify-center rounded-full border border-[#CFC5B4] bg-white font-mono text-xs font-bold text-slate-900 lg:left-0">
                    {step.number}
                  </span>

                  <div className="rounded-md border border-[#E6DFD3] bg-white p-6 transition-colors hover:border-slate-400">
                    <h3 className="font-serif text-xl font-semibold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
