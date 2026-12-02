import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Reveal from './Reveal';

export default function FinalCTA() {
  const { isAuthenticated, isAdmin } = useAuth();

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';
  const requestPath = isAdmin ? '/admin/requests' : '/client/requests/new';

  return (
    <section aria-labelledby="final-cta-heading" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-6 py-14 text-center text-white shadow-xl sm:px-12 sm:py-16">
            {/* Decorative subtle radial glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-blue-500/20 blur-3xl"
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <h2
                id="final-cta-heading"
                className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
              >
                Ready to Get Your Writing Project Started?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Submit your requirements, connect with our team, and keep your writing requests
                organized with WriteFlow.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={requestPath}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500"
                    >
                      {isAdmin ? 'Open Admin Requests' : 'Start Your Request'}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={dashboardPath}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-6 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Go to Dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500"
                    >
                      Create Your Account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-6 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
                    >
                      Login to Dashboard
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
