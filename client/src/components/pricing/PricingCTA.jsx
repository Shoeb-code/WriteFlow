import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function PricingCTA({ onStartRequest }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';

  return (
    <section aria-labelledby="pricing-cta-heading">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-64 w-[32rem] -translate-x-1/2 rounded-full bg-blue-500/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <h2
            id="pricing-cta-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Ready to Submit Your Writing Request?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Lock in your estimated plan and page count, share your brief, and get your confirmed
            quote and delivery date from our team.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onStartRequest}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
            >
              {isAuthenticated
                ? isAdmin
                  ? 'Manage Requests'
                  : 'Submit Writing Request'
                : 'Start Your Request'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-6 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
              >
                <LayoutDashboard className="h-4 w-4" />
                Go to Dashboard
              </Link>
            ) : (
              <a
                href="#pricing-calculator"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-6 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
              >
                <Calculator className="h-4 w-4" />
                Recalculate Estimate
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
