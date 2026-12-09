import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { PORTFOLIO_SAMPLES } from '../data/editorialCatalog';
import Navbar from '../components/homepage/Navbar';
import FinalCTA from '../components/homepage/FinalCTA';
import Footer from '../components/homepage/Footer';
import {
  ParallaxFrame,
  PerspectiveTiltCard,
  SpatialReveal,
} from '../components/motion/SpatialPrimitives';

const FILTER_TABS = ['All', 'Academic', 'Business', 'Technical', 'Notebooks & Labs'];

export default function OurWork() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    document.title = 'Our Work – WriteFlow Illustrative Sample Portfolio';
    window.scrollTo({ top: 0 });
  }, []);

  const visibleSamples = useMemo(() => {
    if (activeFilter === 'All') return PORTFOLIO_SAMPLES;
    return PORTFOLIO_SAMPLES.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const handleRequestSimilar = (workTypeValue) => {
    const prefill = { workType: workTypeValue };
    try {
      sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(prefill));
    } catch {
      // ignore storage issues
    }
    if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', { state: { quote: prefill } });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />

      <main>
        {/* Editorial Portfolio Hero */}
        <section className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SpatialReveal>
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                    Our Work · Format Portfolio
                  </p>
                  <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                    Craft Visible on Every Sheet.
                  </h1>
                  <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                    Illustrative layout specimens showcasing typography, structured sections, graphs,
                    and presentation finishes supported by WriteFlow.
                  </p>
                </div>

                <div className="rounded-sm border border-[#DFD7CA] bg-white px-4 py-3 text-xs text-slate-600 md:max-w-xs">
                  <strong className="font-semibold text-slate-900">Sample Notice:</strong>{' '}
                  Exhibits below are illustrative studio specimens—private client submissions are
                  never published publicly.
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="mt-10 flex flex-wrap gap-2 border-t border-[#E6DFD3] pt-8">
                {FILTER_TABS.map((tab) => {
                  const selected = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveFilter(tab)}
                      className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-slate-900 text-white'
                          : 'border border-[#DFD7CA] bg-white text-slate-700 hover:border-slate-900'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </SpatialReveal>
          </div>
        </section>

        {/* Specimen Portfolio Grid */}
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
              {visibleSamples.map((sample, idx) => (
                <SpatialReveal key={sample.id} delay={(idx % 2) * 80}>
                  <PerspectiveTiltCard className="group flex h-full flex-col justify-between rounded-sm border border-[#DCD3C4] bg-[#FAF8F5] p-6 transition-colors hover:border-[#A89E8E] sm:p-8">
                    <div>
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C7A63]">
                          {sample.folio} · {sample.category}
                        </span>
                        <span className="rounded-sm border border-[#DFD7CA] bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                          Illustrative Sample
                        </span>
                      </div>

                      <ParallaxFrame
                        src={sample.image}
                        alt={sample.imageAlt}
                        className="rounded-sm"
                        imgClassName="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />

                      <h2 className="mt-6 font-serif text-2xl font-semibold text-slate-900">
                        {sample.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {sample.excerpt}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {sample.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-sm border border-[#E6DFD3] bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DFD3] pt-5">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{sample.formatLabel}</p>
                        <p className="font-mono text-[11px] text-slate-500">{sample.pagesLabel}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRequestSimilar(sample.workTypeValue)}
                        className="inline-flex items-center gap-1.5 rounded-sm bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A5F]"
                      >
                        Request Similar
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </PerspectiveTiltCard>
                </SpatialReveal>
              ))}
            </div>
          </div>
        </section>

        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}
