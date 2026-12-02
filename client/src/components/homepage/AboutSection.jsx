import articleWritingImg from '../../assets/images/article-blog-writing.jpg';
import Reveal from './Reveal';

const PILLARS = [
  {
    number: '01',
    title: 'A Clear Starting Point',
    description:
      'Clients can describe exactly what they need, provide references, and share specific instructions.',
  },
  {
    number: '02',
    title: 'A Structured Process',
    description:
      'Every request follows an organized process, from submission and review to delivery.',
  },
  {
    number: '03',
    title: 'A Connected Experience',
    description:
      'Clients and administrators stay connected through request-specific communication and updates.',
  },
];

export default function AboutSection() {
  return (
    <section
      id="about-us"
      aria-labelledby="about-heading"
      className="scroll-mt-20 border-b border-[#E6DFD3] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left: Editorial Copy & 3 Content Blocks */}
        <div className="lg:col-span-7">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
              About WriteFlow
            </p>
            <h2
              id="about-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.15]"
            >
              More Than Words. A Better Way to Get Work Done.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              WriteFlow is designed to make writing requests easier to submit, understand, manage,
              and complete. We bring clients and our writing team together through one organized
              platform.
            </p>

            <div className="mt-10 divide-y divide-[#E6DFD3] border-y border-[#E6DFD3]">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4"
                >
                  <span className="font-mono text-xs font-semibold text-[#8C7A63] sm:col-span-2 sm:pt-1">
                    {pillar.number}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-serif text-lg font-semibold text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Right: Editorial Image */}
        <div className="lg:col-span-5">
          <Reveal delay={80}>
            <figure className="overflow-hidden rounded-md border border-[#DFD7CA] bg-[#FAF8F5] shadow-md shadow-slate-900/5">
              <img
                src={articleWritingImg}
                alt="Writer drafting structured prose on a laptop beside an open notebook and ceramic coffee cup"
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <figcaption className="border-t border-[#E6DFD3] bg-[#FAF8F5] px-4 py-3 text-xs text-slate-600">
                Organized briefs, dedicated request threads, and clear timeline coordination.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
