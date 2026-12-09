import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Feather, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { EDITORIAL_EASE, ScrollProgressRule } from '../motion/SpatialPrimitives';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Our Work', to: '/our-work' },
  { label: 'About', to: '/about' },
  { label: 'Pricing', to: '/pricing' },
];

export default function Navbar() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const startProjectPath = isAuthenticated && isAdmin ? '/admin/requests' : '/register';

  return (
    <>
      <ScrollProgressRule />
      <header
        className={`sticky top-0 z-50 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[#E6DFD3] bg-[#FAF8F5]/95 shadow-[0_6px_24px_-18px_rgba(15,23,42,0.2)]'
            : 'border-b border-[#E6DFD3]/60 bg-[#FAF8F5]/85'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <Link
            to="/"
            onClick={() => {
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="group flex items-center gap-2.5 focus:outline-none"
            aria-label="WriteFlow Home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-slate-900/10 bg-slate-900 text-[#FAF8F5] transition-colors group-hover:bg-[#1E3A5F]">
              <Feather className="h-4 w-4" />
            </span>
            <span className="font-serif text-xl font-semibold tracking-tight text-slate-900">
              WriteFlow
            </span>
          </Link>

          {/* Desktop Center Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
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
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute bottom-0.5 left-3.5 right-3.5 h-[1.5px] bg-[#1E3A5F]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            {isAuthenticated && isAdmin ? (
              <>
                <Link
                  to="/admin/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#EFEAE1] hover:text-slate-900"
                >
                  <LayoutDashboard className="h-4 w-4 text-slate-500" />
                  Dashboard
                </Link>
                <Link
                  to="/admin/requests"
                  className="inline-flex items-center gap-1.5 rounded-sm bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
                >
                  Manage Requests
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-sm px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-[#EFEAE1] hover:text-slate-900"
                >
                  Admin Login
                </Link>
                <Link
                  to={startProjectPath}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
                >
                  Start Your Project
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-sm p-2 text-slate-700 transition-colors hover:bg-[#EFEAE1] lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#E6DFD3] bg-[#FAF8F5] px-4 pb-5 pt-3 lg:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-sm px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? 'bg-[#EFEAE1] font-semibold text-[#1E3A5F]'
                        : 'font-medium text-slate-700 hover:bg-[#EFEAE1]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E6DFD3] pt-4">
              {isAuthenticated && isAdmin ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#D8CFC0] bg-white px-4 py-2.5 text-sm font-medium text-slate-800"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/admin/requests"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-slate-900 px-4 py-2.5 text-sm font-medium text-white"
                  >
                    Manage Requests
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-sm border border-[#D8CFC0] bg-white px-4 py-2.5 text-center text-sm font-medium text-slate-800"
                  >
                    Admin Login
                  </Link>
                  <Link
                    to={startProjectPath}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white"
                  >
                    Start Your Project
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
