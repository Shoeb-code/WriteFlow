import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, SpatialReveal } from '../motion/SpatialPrimitives';

export default function FinalCTA() {
  const { isAuthenticated, isAdmin } = useAuth();
  const targetPath = isAuthenticated && isAdmin ? '/admin/requests' : '/register';

  return (
    <section aria-labelledby="final-cta-heading" className="bg-[#FAF8F5] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-sm border border-[#1E293B] bg-[#0F172A] p-7 text-white sm:p-12 lg:grid-cols-12 lg:gap-12 lg:p-14">
            <div className="space-y-6 lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C7B8A1]">
                Start Today
              </p>
              <h2
                id="final-cta-heading"
                className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.08]"
              >
                Let&apos;s Create Something Meaningful.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Share your pages, topic, and preferred date in under two minutes—no client account
                needed.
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
                  View Pricing
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ParallaxFrame
                src={STUDIO_MEDIA.projectWork}
                alt="Linen-bound project monograph and fanned manuscript pages in sunlit WriteFlow studio"
                className="rounded-sm border-slate-700 bg-slate-800"
                imgClassName="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </SpatialReveal>
      </div>
    </section>
  );
}
