import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="border-t border-[#273449] bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-slate-900">
                <Feather className="h-4 w-4" />
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight">WriteFlow</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              An editorial writing studio and structured request platform turning ideas, briefs, and
              syllabi into finished documents.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C7B8A1]">
              Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-white">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/our-work" className="transition-colors hover:text-white">
                  Our Work
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="transition-colors hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="transition-colors hover:text-white">
                  Reviews
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Start & Console */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C7B8A1]">
              Requests &amp; Admin
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {isAuthenticated && isAdmin ? (
                <>
                  <li>
                    <Link to="/admin/dashboard" className="transition-colors hover:text-white">
                      Admin Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/requests" className="transition-colors hover:text-white">
                      Manage Requests
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/pricing" className="transition-colors hover:text-white">
                      Pricing CMS
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Start Your Project
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      Admin Login
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} WriteFlow. Editorial Writing &amp; Request Studio.</p>
          <p>Sample previews are illustrative formats. Delivery dates are confirmed upon brief review.</p>
        </div>
      </div>
    </footer>
  );
}
