import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/homepage/Navbar';
import Footer from '../components/homepage/Footer';
import OurWorkHero3D from '../components/our-work/OurWorkHero3D';
import PublicationExhibit from '../components/our-work/PublicationShowcaseCards';
import SpecimenPreviewModal from '../components/our-work/SpecimenPreviewModal';
import OurWorkCTA from '../components/our-work/OurWorkCTA';
import {
  OUR_WORK_FILTERS,
  OUR_WORK_SPECIMENS,
} from '../components/our-work/ourWorkCatalog';
import { EDITORIAL_EASE, SpatialReveal } from '../components/motion/SpatialPrimitives';

export default function OurWork() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const [activeFilter, setActiveFilter] = useState('All Work');
  const [selectedSpecimen, setSelectedSpecimen] = useState(null);

  useEffect(() => {
    document.title = 'Our Work – WriteFlow Editorial 3D Portfolio';
    window.scrollTo({ top: 0 });
  }, []);

  const filteredSpecimens = useMemo(() => {
    if (activeFilter === 'All Work') return OUR_WORK_SPECIMENS;
    return OUR_WORK_SPECIMENS.filter((item) => item.filterCategory === activeFilter);
  }, [activeFilter]);

  const handleRequestSimilar = (workTypeValue) => {
    const prefill = { workType: workTypeValue };
    try {
      sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(prefill));
    } catch {
      // ignore storage issues
    }
    setSelectedSpecimen(null);

    if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', { state: { quote: prefill } });
    }
  };

  const startProjectPath = isAuthenticated && isAdmin ? '/admin/requests' : '/register';

  // Organized references for asymmetric All Work exhibition
  const specimenById = useMemo(
    () => Object.fromEntries(OUR_WORK_SPECIMENS.map((item) => [item.id, item])),
    []
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />

      <main>
        {/* 1. Cinematic Image-First 3D Hero */}
        <section
          aria-labelledby="our-work-page-heading"
          className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="lg:col-span-5">
              <SpatialReveal className="space-y-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                  OUR WORK
                </p>

                <h1
                  id="our-work-page-heading"
                  className="font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]"
                >
                  Work That Speaks for{' '}
                  <span className="italic text-[#1E3A5F]">Itself.</span>
                </h1>

                <p className="max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
                  Thoughtfully crafted assignments, research, reports, and publications — designed
                  with clarity and purpose.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    to={startProjectPath}
                    className="inline-flex items-center gap-2 rounded-sm bg-slate-900 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
                  >
                    {isAuthenticated && isAdmin ? 'Manage Requests' : 'Start Your Project'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href="#specimen-gallery"
                    className="inline-flex items-center gap-2 rounded-sm border border-[#CFC5B4] bg-white px-5 py-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8]"
                  >
                    Browse Specimens
                    <ArrowDown className="h-4 w-4 text-[#1E3A5F]" />
                  </a>
                </div>

                <div className="border-t border-[#E6DFD3] pt-5 text-xs text-slate-500">
                  <strong className="font-semibold text-slate-700">Illustrative Specimens:</strong>{' '}
                  Representative studio mockups demonstrating layout craft—private client files are
                  never shared.
                </div>
              </SpatialReveal>
            </div>

            <div className="lg:col-span-7">
              <SpatialReveal delay={80}>
                <OurWorkHero3D />
              </SpatialReveal>
            </div>
          </div>
        </section>

        {/* 2. Editorial Category Filter Bar */}
        <section
          id="specimen-gallery"
          aria-labelledby="gallery-heading"
          className="scroll-mt-16 bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SpatialReveal>
              <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD3] pb-6 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                    Publication Archive
                  </p>
                  <h2
                    id="gallery-heading"
                    className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
                  >
                    Eight Disciplines in Physical Detail.
                  </h2>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs text-slate-500">
                  <span data-testid="specimen-count">
                    {filteredSpecimens.length}{' '}
                    {filteredSpecimens.length === 1 ? 'Specimen' : 'Specimens'}
                  </span>
                  {activeFilter !== 'All Work' && (
                    <button
                      type="button"
                      onClick={() => setActiveFilter('All Work')}
                      className="cursor-pointer rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] px-2.5 py-1 font-sans text-[11px] font-semibold text-slate-700 hover:border-slate-900"
                    >
                      Show All
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter publications by category"
                className="mt-6 flex flex-wrap gap-2"
              >
                {OUR_WORK_FILTERS.map((filterName) => {
                  const selected = activeFilter === filterName;
                  return (
                    <button
                      key={filterName}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveFilter(filterName)}
                      className={`cursor-pointer rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-slate-900 text-white'
                          : 'border border-[#DFD7CA] bg-[#FAF8F5] text-slate-700 hover:border-slate-900 hover:bg-white'
                      }`}
                    >
                      {filterName}
                    </button>
                  );
                })}
              </div>
            </SpatialReveal>

            {/* 3. Asymmetric 3D Publication Gallery */}
            <div className="mt-12 sm:mt-16">
              <AnimatePresence mode="wait">
                {activeFilter === 'All Work' ? (
                  <motion.div
                    key="all-work-asymmetric"
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                    className="space-y-16 sm:space-y-24"
                  >
                    {/* Exhibit 1: Full-Width Featured Open Research Publication */}
                    <SpatialReveal>
                      <PublicationExhibit
                        specimen={specimenById['research-synthesis-spread']}
                        onInspect={setSelectedSpecimen}
                        onRequestSimilar={handleRequestSimilar}
                      />
                    </SpatialReveal>

                    {/* Exhibit 2 & 3: Asymmetric 7 + 5 Split (Project Stack + Offset Hardcover Report) */}
                    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                      <div className="lg:col-span-7">
                        <SpatialReveal>
                          <PublicationExhibit
                            specimen={specimenById['capstone-project-monograph']}
                            onInspect={setSelectedSpecimen}
                            onRequestSimilar={handleRequestSimilar}
                          />
                        </SpatialReveal>
                      </div>
                      <div className="lg:col-span-5 lg:mt-16">
                        <SpatialReveal delay={80}>
                          <PublicationExhibit
                            specimen={specimenById['corporate-executive-report']}
                            onInspect={setSelectedSpecimen}
                            onRequestSimilar={handleRequestSimilar}
                          />
                        </SpatialReveal>
                      </div>
                    </div>

                    {/* Exhibit 4 & 5: Asymmetric 5 + 7 Split (Lab Plate + Editorial Magazine Spread) */}
                    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                      <div className="lg:col-span-5">
                        <SpatialReveal>
                          <PublicationExhibit
                            specimen={specimenById['optics-lab-documentation']}
                            onInspect={setSelectedSpecimen}
                            onRequestSimilar={handleRequestSimilar}
                          />
                        </SpatialReveal>
                      </div>
                      <div className="lg:col-span-7">
                        <SpatialReveal delay={80}>
                          <PublicationExhibit
                            specimen={specimenById['editorial-magazine-feature']}
                            onInspect={setSelectedSpecimen}
                            onRequestSimilar={handleRequestSimilar}
                          />
                        </SpatialReveal>
                      </div>
                    </div>

                    {/* Exhibit 6, 7 & 8: Staggered Trio (Assignments + Open Notebook + Practical Binder) */}
                    <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
                      <SpatialReveal>
                        <PublicationExhibit
                          specimen={specimenById['academic-assignment-layers']}
                          onInspect={setSelectedSpecimen}
                          onRequestSimilar={handleRequestSimilar}
                        />
                      </SpatialReveal>

                      <div className="lg:mt-12">
                        <SpatialReveal delay={70}>
                          <PublicationExhibit
                            specimen={specimenById['ruled-notebook-compilation']}
                            onInspect={setSelectedSpecimen}
                            onRequestSimilar={handleRequestSimilar}
                          />
                        </SpatialReveal>
                      </div>

                      <SpatialReveal delay={140}>
                        <PublicationExhibit
                          specimen={specimenById['engineering-practical-binder']}
                          onInspect={setSelectedSpecimen}
                          onRequestSimilar={handleRequestSimilar}
                        />
                      </SpatialReveal>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeFilter}
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="mx-auto grid max-w-4xl grid-cols-1 gap-10"
                  >
                    {filteredSpecimens.map((specimen) => (
                      <PublicationExhibit
                        key={specimen.id}
                        specimen={specimen}
                        onInspect={setSelectedSpecimen}
                        onRequestSimilar={handleRequestSimilar}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        <OurWorkCTA />
      </main>

      <Footer />

      <SpecimenPreviewModal
        specimen={selectedSpecimen}
        onClose={() => setSelectedSpecimen(null)}
        onRequestSimilar={handleRequestSimilar}
      />
    </div>
  );
}
