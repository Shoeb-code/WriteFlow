import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function PricingCTA({ onStartRequest }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';

  return (
    <section aria-labelledby="pricing-cta-heading">
      <div className="rounded-md border border-[#1E293B] bg-[#132238] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C7B8A1]">
          Next Step
        </p>
        <h2
          id="pricing-cta-heading"
          className="mt-3 font-serif text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          Ready to Submit Your Writing Request?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Proceed with your chosen plan and page estimate, share your brief, and let the admin
          confirm the final price and delivery date.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onStartRequest}
            className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#FAF8F5]"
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
              className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10"
            >
              <LayoutDashboard className="h-4 w-4" />
              Go to Dashboard
            </Link>
          ) : (
            <a
              href="#pricing-calculator"
              className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10"
            >
              <Calculator className="h-4 w-4" />
              Recalculate Estimate
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
