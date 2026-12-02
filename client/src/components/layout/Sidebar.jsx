import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Feather, LogOut, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function Sidebar({
  navItems = [],
  navSections = null,
  portalLabel,
  mobileOpen,
  onClose,
  fixedDesktop = false,
}) {
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onClose]);

  const handleLogout = async () => {
    await logout();
    onClose?.();
  };

  const sections = navSections || [{ title: null, items: navItems }];

  const isItemActive = (item) => {
    const currentFull = `${location.pathname}${location.search}`;
    if (item.to.includes('?')) {
      return currentFull === item.to;
    }
    if (item.end) {
      return location.pathname === item.to && !location.search;
    }
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  const sidebarContent = (
    <div className="flex h-full min-h-0 flex-col bg-slate-900 text-slate-200">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
        <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
            <Feather className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">WriteFlow</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {portalLabel}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Independent Scrollable Navigation */}
      <nav aria-label="Sidebar Navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {sections.map((section, secIdx) => (
          <div key={section.title || secIdx} className="space-y-1">
            {section.title && (
              <p className="px-3.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {section.title}
              </p>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-xs font-semibold text-blue-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Fixed User Footer */}
      <div className="shrink-0 border-t border-slate-800 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-slate-800/70 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold uppercase text-blue-300">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name || 'Admin'}</p>
            <p className="truncate text-xs text-slate-400">{user?.email || 'Administrator'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={
          fixedDesktop
            ? 'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:h-screen lg:w-[260px] lg:flex-col lg:border-r lg:border-slate-800'
            : 'hidden w-[260px] shrink-0 lg:block'
        }
      >
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation drawer">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <aside className="relative z-10 h-full w-[260px] max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
