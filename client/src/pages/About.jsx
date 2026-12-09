import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STUDIO_MEDIA } from '../data/editorialCatalog';
import Navbar from '../components/homepage/Navbar';
import FinalCTA from '../components/homepage/FinalCTA';
import Footer from '../components/homepage/Footer';
import { ParallaxFrame, SpatialReveal } from '../components/motion/SpatialPrimitives';

const STUDIO_PRINCIPLES = [
  {
    number: '01',
    title: 'Clear Starting Point',
    text: 'Submit your category, page count, instructions, and reference documents directly—no account registration required.',
  },
  {
    number: '02',
    title: 'Human Review First',
    text: 'Every work request is reviewed individually so page formatting, scope, and delivery dates are confirmed clearly.',
  },
  {
    number: '03',
    title: 'Direct Coordination',
    text: 'Verified contact details and reference IDs keep phone, WhatsApp, and email updates organized in one thread.',
  },
];

export default function About() {
  useEffect(() => {
    document.title = 'About – WriteFlow Editorial Writing Studio';
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />

      <main>
        {/* Editorial Headline */}
        <section className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SpatialReveal>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                About WriteFlow
              </p>
              <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.3rem] lg:leading-[1.08]">
                More Than Words. A Clearer Way to Get Written Work Done.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                WriteFlow pairs disciplined editorial craft with a streamlined brief-to-delivery
                workflow—replacing messy chat threads with structured request coordination.
              </p>
            </SpatialReveal>

            {/* Full-Width Parallax Studio Frame */}
            <SpatialReveal delay={90} className="mt-12">
              <ParallaxFrame
                src={STUDIO_MEDIA.hero}
                alt="WriteFlow editorial workspace in natural window light"
                className="rounded-sm shadow-[0_24px_60px_-28px_rgba(15,23,42,0.2)]"
                imgClassName="aspect-[16/9] w-full object-cover"
                loading="eager"
              />
            </SpatialReveal>
          </div>
        </section>

        {/* Three Editorial Pillars */}
        <section className="border-b border-[#E6DFD3] bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
              {STUDIO_PRINCIPLES.map((pillar, idx) => (
                <SpatialReveal key={pillar.number} delay={idx * 80}>
                  <div className="border-t border-[#DCD3C4] pt-6">
                    <span className="font-mono text-xs font-semibold text-[#8C7A63]">
                      {pillar.number}
                    </span>
                    <h2 className="mt-3 font-serif text-2xl font-semibold text-slate-900">
                      {pillar.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{pillar.text}</p>
                  </div>
                </SpatialReveal>
              ))}
            </div>

            <SpatialReveal delay={120}>
              <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#E6DFD3] pt-12 sm:grid-cols-3">
                <Link
                  to="/services"
                  className="group rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] p-6 transition-colors hover:border-slate-900"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A6A56]">
                    Explore
                  </span>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-serif text-xl font-semibold text-slate-900">
                      Our Services
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                <Link
                  to="/our-work"
                  className="group rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] p-6 transition-colors hover:border-slate-900"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A6A56]">
                    Inspect
                  </span>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-serif text-xl font-semibold text-slate-900">
                      Sample Portfolio
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                <Link
                  to="/pricing"
                  className="group rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] p-6 transition-colors hover:border-slate-900"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A6A56]">
                    Estimate
                  </span>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-serif text-xl font-semibold text-slate-900">
                      Per-Page Pricing
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </div>
            </SpatialReveal>
          </div>
        </section>

        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}
