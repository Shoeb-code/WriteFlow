import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

export default function AboutFinalCTA() {
  const { isAuthenticated, isAdmin } = useAuth();
  const startPath = isAuthenticated && isAdmin ? '/admin/requests' : '/register';

  return (
    <section aria-labelledby="about-cta-heading" className="bg-[#FAF8F5] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-sm border border-[#1E293B] bg-[#0F172A] p-7 text-white sm:p-12 lg:grid-cols-12 lg:gap-12 lg:p-14">
            <div className="space-y-6 lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C7B8A1]">
                Begin With WriteFlow
              </p>
              <h2
                id="about-cta-heading"
                className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.08]"
              >
                Have Something in Mind? Let&apos;s Begin.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Tell us what you&apos;re working on. We&apos;ll take the time to understand your
                requirements.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={startPath}
                  className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#F3EFE8]"
                >
                  {isAuthenticated && isAdmin ? 'Manage Requests' : 'Start Your Project'}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/our-work"
                  className="inline-flex items-center gap-2 rounded-sm border border-slate-600 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-slate-300 hover:bg-white/5"
                >
                  Explore Our Work
                </Link>
              </div>
            </div>

            {/* Right 3D Composition: Finished Report + Open Notebook Sheet + Stacked Depth */}
            <div className="lg:col-span-6">
              <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3}>
                <div className="relative pb-4 pr-4">
                  {/* Stacked Cream Page Edges */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-1 left-3.5 right-0 top-3.5 rounded-sm border border-slate-600/80 bg-[#EDE7DC]"
                  />

                  <ParallaxFrame
                    src={STUDIO_MEDIA.projectWork}
                    alt="Bound project publication and printed pages on oak table"
                    className="relative rounded-sm border-slate-700 bg-slate-800 shadow-[0_26px_64px_-22px_rgba(0,0,0,0.45)]"
                    imgClassName="aspect-[4/3] w-full object-cover"
                    parallaxOffset={16}
                  />

                  {/* Small Floating Open Notebook Card */}
                  <div
                    aria-hidden="true"
                    className="mt-3 hidden rounded-sm border border-[#D4C9B8] bg-white p-2.5 shadow-xl sm:absolute sm:-bottom-2 sm:-left-6 sm:mt-0 sm:block sm:w-44"
                  >
                    <img
                      src={STUDIO_MEDIA.notebook}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full rounded-[2px] object-cover"
                    />
                  </div>
                </div>
              </PerspectiveTiltCard>
            </div>
          </div>
        </SpatialReveal>
      </div>
    </section>
  );
}
