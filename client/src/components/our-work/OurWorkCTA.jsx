import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

export default function OurWorkCTA() {
  const { isAuthenticated, isAdmin } = useAuth();
  const targetPath = isAuthenticated && isAdmin ? '/admin/requests' : '/register';

  return (
    <section aria-labelledby="our-work-cta-heading" className="bg-[#FAF8F5] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-sm border border-[#1E293B] bg-[#0F172A] p-7 text-white sm:p-12 lg:grid-cols-12 lg:gap-12 lg:p-14">
            <div className="space-y-6 lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C7B8A1]">
                Commission Your Brief
              </p>
              <h2
                id="our-work-cta-heading"
                className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.08]"
              >
                Let&apos;s Create Something Meaningful.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Have a project in mind? Share your requirements and let WriteFlow help bring your
                ideas to life.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={targetPath}
                  className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#F3EFE8]"
                >
                  {isAuthenticated && isAdmin ? 'Manage Requests' : 'Start Your Project'}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/pricing"
                  className="inline-flex items-center gap-2 rounded-sm border border-slate-600 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-slate-300 hover:bg-white/5"
                >
                  Explore Pricing
                </Link>
              </div>
            </div>

            {/* 3D Stacked Bound Publication + Cream Page Depth */}
            <div className="lg:col-span-6">
              <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3}>
                <div className="relative pb-3 pr-3">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-3.5 right-0 top-3.5 rounded-sm border border-slate-600/80 bg-[#EDE7DC]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-1.5 right-1.5 top-1.5 rounded-sm border border-slate-600/60 bg-[#F8F5EE]"
                  />
                  <ParallaxFrame
                    src={STUDIO_MEDIA.projectWork}
                    alt="Bound WriteFlow project monograph beside notebook sheets and silver laptop"
                    className="relative rounded-sm border-slate-700 bg-slate-800 shadow-[0_26px_64px_-22px_rgba(0,0,0,0.45)]"
                    imgClassName="aspect-[4/3] w-full object-cover"
                    parallaxOffset={16}
                  />
                </div>
              </PerspectiveTiltCard>
            </div>
          </div>
        </SpatialReveal>
      </div>
    </section>
  );
}
