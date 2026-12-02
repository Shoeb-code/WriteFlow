import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Feather, MessageSquare } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';

  const scrollToSection = (e, id) => {
    e.preventDefault();
    if (location.pathname === '/') {
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(id === 'home' ? '/' : `/#${id}`);
  };

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <a
              href="#home"
              onClick={(e) => scrollToSection(e, 'home')}
              className="inline-flex items-center gap-2.5 text-white"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                <Feather className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold tracking-tight">WriteFlow</span>
            </a>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              An online writing request management platform designed to keep briefs, deadlines, and
              client-team communication organized in one workspace.
            </p>
          </div>

          {/* Column 2: Platform */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => scrollToSection(e, 'home')}
                  className="transition-colors hover:text-white"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  onClick={(e) => scrollToSection(e, 'services')}
                  className="transition-colors hover:text-white"
                >
                  Services
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => scrollToSection(e, 'how-it-works')}
                  className="transition-colors hover:text-white"
                >
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/pricing" className="transition-colors hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => scrollToSection(e, 'faq')}
                  className="transition-colors hover:text-white"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to={dashboardPath} className="transition-colors hover:text-white">
                      {isAdmin ? 'Admin Dashboard' : 'Client Dashboard'}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={isAdmin ? '/admin/requests' : '/client/requests/new'}
                      className="transition-colors hover:text-white"
                    >
                      {isAdmin ? 'Manage Requests' : 'Submit New Request'}
                    </Link>
                  </li>
                  <li>
                    <Link to="/pricing" className="transition-colors hover:text-white">
                      Pricing &amp; Calculator
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Register
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/client/dashboard" className="transition-colors hover:text-white">
                      Client Dashboard
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Contact
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-2.5 text-slate-400">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <p className="leading-relaxed">
                  Reach our editorial team directly through your request conversation thread after
                  signing in.
                </p>
              </div>
              <div>
                <Link
                  to={isAuthenticated ? dashboardPath : '/login'}
                  className="inline-flex items-center text-xs font-semibold text-blue-400 transition-colors hover:text-blue-300"
                >
                  {isAuthenticated ? 'Open Workspace →' : 'Sign in to Message Team →'}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 border-t border-slate-800/80 pt-8 text-center text-xs text-slate-500 sm:text-left">
          <p>Copyright &copy; 2026 WriteFlow.</p>
        </div>
      </div>
    </footer>
  );
}
