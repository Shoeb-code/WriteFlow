import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { SERVICES_CATALOG } from '../data/editorialCatalog';
import Navbar from '../components/homepage/Navbar';
import FinalCTA from '../components/homepage/FinalCTA';
import Footer from '../components/homepage/Footer';
import { ParallaxFrame, SpatialReveal } from '../components/motion/SpatialPrimitives';

export default function Services() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Services – WriteFlow Editorial Writing Studio';
    window.scrollTo({ top: 0 });
  }, []);

  const handleRequestService = (workTypeValue) => {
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
        {/* Minimal Editorial Header */}
        <section className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SpatialReveal>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                WriteFlow · Services
              </p>
              <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                Written Work Structured for Clarity.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Eight focused writing categories—each paired with clean formatting and confirmed
                delivery coordination.
              </p>

              {/* Jump Index */}
              <div className="mt-8 flex flex-wrap gap-2">
                {SERVICES_CATALOG.map((service) => (
                  <a
                    key={service.id}
                    href={`#${service.id}`}
                    className="rounded-sm border border-[#DFD7CA] bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-900 hover:text-slate-900"
                  >
                    {service.index} · {service.title}
                  </a>
                ))}
              </div>
            </SpatialReveal>
          </div>
        </section>

        {/* Asymmetric Image-Led Service Showcase */}
        <section className="bg-white">
          <div className="mx-auto max-w-7xl divide-y divide-[#E6DFD3] px-4 sm:px-6 lg:px-8">
            {SERVICES_CATALOG.map((service, idx) => {
              const imageRight = idx % 2 === 1;
              return (
                <article
                  key={service.id}
                  id={service.id}
                  className="scroll-mt-24 grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-12 lg:gap-16 lg:py-24"
                >
                  <div className={`lg:col-span-7 ${imageRight ? 'lg:order-2' : 'lg:order-1'}`}>
                    <SpatialReveal>
                      <ParallaxFrame
                        src={service.image}
                        alt={service.imageAlt}
                        className="rounded-sm shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)]"
                        imgClassName="aspect-[4/3] w-full object-cover"
                      />
                    </SpatialReveal>
                  </div>

                  <div className={`lg:col-span-5 ${imageRight ? 'lg:order-1' : 'lg:order-2'}`}>
                    <SpatialReveal delay={80}>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8C7A63]">
                        {service.index} · {service.categoryTag}
                      </span>
                      <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                        {service.title}
                      </h2>
                      <p className="mt-3 text-base leading-relaxed text-slate-600">
                        {service.shortLine}
                      </p>

                      <ul className="mt-6 space-y-2.5 border-t border-[#EFECE6] pt-6 text-sm text-slate-700">
                        {service.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-3">
                            <span className="h-1 w-4 bg-[#1E3A5F]" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-8">
                        <button
                          type="button"
                          onClick={() => handleRequestService(service.workTypeValue)}
                          className="inline-flex items-center gap-2 rounded-sm bg-slate-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
                        >
                          Request {service.title}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </SpatialReveal>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}
