import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Reveal from './Reveal';

export default function FinalCTA() {
  const { isAuthenticated, isAdmin } = useAuth();

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';
  const requestPath = isAdmin ? '/admin/requests' : '/client/requests/new';

  return (
    <section aria-labelledby="final-cta-heading" className="bg-[#FAF8F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-md border border-[#1E293B] bg-[#132238] px-6 py-14 text-center text-white sm:px-14 sm:py-18">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C7B8A1]">
              Get Started with WriteFlow
            </p>
            <h2
              id="final-cta-heading"
              className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              Have a Writing Project in Mind?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Tell us what you are working on. Share your requirements and let us help you organize
              the next steps.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to={requestPath}
                    className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#FAF8F5]"
                  >
                    {isAdmin ? 'Manage Requests' : 'Start Your Request'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={dashboardPath}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    Go to Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    state={{ redirectTo: '/client/requests/new' }}
                    className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#FAF8F5]"
                  >
                    Start Your Request
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-md border border-slate-500 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    Create an Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
