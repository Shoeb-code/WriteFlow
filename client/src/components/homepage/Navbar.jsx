import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Feather, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { label: 'Home', hash: 'home', type: 'section' },
  { label: 'Services', hash: 'services', type: 'section' },
  { label: 'Our Work', hash: 'our-work', type: 'section' },
  { label: 'How It Works', hash: 'how-it-works', type: 'section' },
  { label: 'About Us', hash: 'about-us', type: 'section' },
  { label: 'Pricing', to: '/pricing', type: 'route' },
];

export default function Navbar() {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);

      if (location.pathname !== '/') return;
      const sectionIds = ['home', 'about-us', 'services', 'our-work', 'how-it-works'];
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';
  const startRequestPath = isAdmin ? '/admin/requests' : '/client/requests/new';
  const isPricingPage = location.pathname === '/pricing';

  const handleSectionClick = (e, hash) => {
    e.preventDefault();
    setMobileOpen(false);

    if (location.pathname === '/') {
      setActiveSection(hash);
      if (hash === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    navigate(hash === 'home' ? '/' : `/#${hash}`);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'border-b border-[#E6DFD3] bg-[#FAF8F5]/92 shadow-sm backdrop-blur-md'
          : 'border-b border-[#E6DFD3]/70 bg-[#FAF8F5]/95 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Wordmark & Logo */}
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              handleSectionClick(e, 'home');
            }
          }}
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="WriteFlow Home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-900/10 bg-slate-900 text-[#FAF8F5] transition-colors group-hover:bg-[#1E3A5F]">
            <Feather className="h-4 w-4" />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-slate-900">
            WriteFlow
          </span>
        </Link>

        {/* Center: Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            if (item.type === 'route') {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3.5 py-2 text-sm transition-colors ${
                    active
                      ? 'font-semibold text-[#1E3A5F]'
                      : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 bg-[#1E3A5F]" />
                  )}
                </Link>
              );
            }

            const isActive = location.pathname === '/' && activeSection === item.hash;
            return (
              <a
                key={item.hash}
                href={item.hash === 'home' ? '/' : `/#${item.hash}`}
                onClick={(e) => handleSectionClick(e, item.hash)}
                className={`relative px-3.5 py-2 text-sm transition-colors ${
                  isActive
                    ? 'font-semibold text-slate-900'
                    : 'font-medium text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 bg-slate-900" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Auth Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#EFEAE1] hover:text-slate-900"
              >
                <LayoutDashboard className="h-4 w-4 text-slate-500" />
                {user?.name ? `${user.name.split(' ')[0]}'s Dashboard` : 'Dashboard'}
              </Link>
              <Link
                to={startRequestPath}
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
              >
                {isAdmin ? 'Manage Requests' : 'Start Your Project'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-md px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#EFEAE1] hover:text-slate-900"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 transition-colors hover:bg-[#EFEAE1] lg:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-[#E6DFD3] bg-[#FAF8F5] px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              if (item.type === 'route') {
                const active = isPricingPage && item.to === '/pricing';
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-md px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? 'bg-[#EFEAE1] font-semibold text-[#1E3A5F]'
                        : 'font-medium text-slate-700 hover:bg-[#EFEAE1]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              }

              const isActive = location.pathname === '/' && activeSection === item.hash;
              return (
                <a
                  key={item.hash}
                  href={item.hash === 'home' ? '/' : `/#${item.hash}`}
                  onClick={(e) => handleSectionClick(e, item.hash)}
                  className={`rounded-md px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#EFEAE1] font-semibold text-slate-900'
                      : 'font-medium text-slate-700 hover:bg-[#EFEAE1]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E6DFD3] pt-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D8CFC0] bg-white px-4 py-2.5 text-sm font-medium text-slate-800"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  to={startRequestPath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white"
                >
                  {isAdmin ? 'Manage Requests' : 'Start Your Project'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md border border-[#D8CFC0] bg-white px-4 py-2.5 text-center text-sm font-medium text-slate-800"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
