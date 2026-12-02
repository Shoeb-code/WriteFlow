import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Feather } from 'lucide-react';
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
    <footer className="border-t border-[#273449] bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link
              to="/"
              onClick={(e) => {
                if (location.pathname === '/') {
                  scrollToSection(e, 'home');
                }
              }}
              className="inline-flex items-center gap-2.5 text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-slate-900">
                <Feather className="h-4 w-4" />
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight">WriteFlow</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              A structured writing service and request management platform connecting clients and
              our editorial team from brief submission to final delivery.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C7B8A1]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="/#home"
                  onClick={(e) => scrollToSection(e, 'home')}
                  className="transition-colors hover:text-white"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => scrollToSection(e, 'services')}
                  className="transition-colors hover:text-white"
                >
                  Services
                </a>
              </li>
              <li>
                <a
                  href="/#our-work"
                  onClick={(e) => scrollToSection(e, 'our-work')}
                  className="transition-colors hover:text-white"
                >
                  Our Work
                </a>
              </li>
              <li>
                <a
                  href="/#about-us"
                  onClick={(e) => scrollToSection(e, 'about-us')}
                  className="transition-colors hover:text-white"
                >
                  About Us
                </a>
              </li>
              <li>
                <Link to="/pricing" className="transition-colors hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="transition-colors hover:text-white">
                  Client Reviews
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C7B8A1]">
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
                      {isAdmin ? 'Manage Requests' : 'Submit Request'}
                    </Link>
                  </li>
                  <li>
                    <Link to="/pricing" className="transition-colors hover:text-white">
                      Pricing Plans
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Submit Work Request
                    </Link>
                  </li>
                  <li>
                    <Link to="/pricing" className="transition-colors hover:text-white">
                      Pricing Plans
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

        <div className="mt-12 border-t border-slate-800 pt-8 text-xs text-slate-400">
          <p>Copyright &copy; 2026 WriteFlow.</p>
        </div>
      </div>
    </footer>
  );
}
