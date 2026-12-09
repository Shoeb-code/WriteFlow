import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { SERVICES_CATALOG } from '../../data/editorialCatalog';
import { SpatialReveal } from '../motion/SpatialPrimitives';
import ServicesCarousel3D from './ServicesCarousel3D';

export default function ServicesSection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const sectionRef = useRef(null);

  const handleRequestCategory = (workTypeValue) => {
    const prefill = { workType: workTypeValue };
    try {
      sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(prefill));
    } catch {
      // ignore storage failures
    }

    if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', { state: { quote: prefill } });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="relative scroll-mt-16 border-b border-[#E6DFD3] bg-white lg:h-[185vh]"
    >
      {/* Top-aligned sticky frame gives maximum vertical room to the large 3D centerpiece */}
      <div className="py-10 sm:py-12 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-hidden lg:pb-4 lg:pt-4">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SpatialReveal>
            <div className="flex flex-col justify-between gap-3 border-b border-[#E6DFD3] pb-3.5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                  What We Do
                </p>
                <h2
                  id="services-heading"
                  className="mt-1 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl"
                >
                  Eight Disciplines. One Studio Standard.
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Explore our eight writing categories arranged in an interactive 360° studio
                  showcase.
                </p>
              </div>

              <Link
                to="/services"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-sm border border-[#CFC5B4] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8] md:self-auto"
              >
                Explore All Services
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </SpatialReveal>
        </div>

        {/* Carousel sits full-width inside max-w-[1400px] so flanking 84% cards showcase richly */}
        <div className="mt-3 sm:mt-4">
          <ServicesCarousel3D
            services={SERVICES_CATALOG}
            scrollTargetRef={sectionRef}
            onRequestService={handleRequestCategory}
          />
        </div>
      </div>
    </section>
  );
}
