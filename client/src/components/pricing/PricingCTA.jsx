import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, PerspectiveTiltCard, SpatialReveal } from '../motion/SpatialPrimitives';

export default function PricingCTA({ onStartRequest }) {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <section aria-labelledby="pricing-cta-heading" className="bg-[#FAF8F5] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-sm border border-[#1E293B] bg-[#0F172A] p-7 text-white sm:p-12 lg:grid-cols-12 lg:gap-12 lg:p-14">
            <div className="space-y-6 lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C7B8A1]">
                Start Your Request
              </p>
              <h2
                id="pricing-cta-heading"
                className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.08]"
              >
                Your Next Project Starts Here.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Share your requirements and let us take care of the writing.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onStartRequest}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#F3EFE8]"
                >
                  {isAuthenticated && isAdmin ? 'Manage Requests' : 'Start Your Project'}
                  <ArrowRight className="h-4 w-4" />
                </button>

                {isAuthenticated && isAdmin ? (
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex items-center gap-2 rounded-sm border border-slate-600 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-slate-300 hover:bg-white/5"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                ) : (
                  <a
                    href="#pricing-calculator"
                    className="inline-flex items-center gap-2 rounded-sm border border-slate-600 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-slate-300 hover:bg-white/5"
                  >
                    <Calculator className="h-4 w-4" />
                    Recalculate Estimate
                  </a>
                )}
              </div>
            </div>

            {/* 3D Layered Publication Monograph Composition */}
            <div className="lg:col-span-6">
              <PerspectiveTiltCard maxTilt={2.2} hoverLift={-3}>
                <div className="relative pb-2.5 pr-2.5">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-3 right-0 top-3 rounded-sm border border-slate-600/80 bg-[#EDE7DC]"
                  />
                  <ParallaxFrame
                    src={STUDIO_MEDIA.projectWork}
                    alt="Bound project monograph and neatly arranged manuscript pages on oak desk"
                    className="relative rounded-sm border-slate-700 bg-slate-800 shadow-[0_24px_60px_-22px_rgba(0,0,0,0.45)]"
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
