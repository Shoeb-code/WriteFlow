import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function AdminHeader({
  onMenuClick,
  title,
  breadcrumbs = [],
  newRequestsCount = 0,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      {/* Left: Hamburger + Breadcrumbs + Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs text-slate-400 sm:flex">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb.label} className="inline-flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-300" />}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-slate-700">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-slate-600">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h1>
        </div>
      </div>

      {/* Right: Public Preview + Notifications + Admin Profile Menu */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          to="/pricing"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
        >
          Live Pricing
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {(user?.unreadMessagesCount > 0 || newRequestsCount > 0) && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                {(user?.unreadMessagesCount || 0) + newRequestsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Workspace Alerts
                </p>
              </div>
              <div className="mt-2 space-y-1.5 text-xs">
                <Link
                  to="/admin/requests?status=New"
                  onClick={() => setNotifOpen(false)}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-slate-700 hover:bg-slate-50"
                >
                  <span>New Client Requests</span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                    {newRequestsCount}
                  </span>
                </Link>
                <Link
                  to="/admin/requests"
                  onClick={() => setNotifOpen(false)}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-slate-700 hover:bg-slate-50"
                >
                  <span>Unread Client Messages</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {user?.unreadMessagesCount || 0}
                  </span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1.5 pl-2 pr-2.5 transition-colors hover:bg-slate-50"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold uppercase text-white">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="max-w-[130px] truncate text-xs font-semibold text-slate-900">
                {user?.name || 'Admin'}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Administrator
              </p>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
              <div className="border-b border-slate-100 px-3.5 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">{user?.name || 'Admin'}</p>
                <p className="truncate text-xs text-slate-500">{user?.email || 'shoebkhanjmi076@gmail.com'}</p>
              </div>
              <div className="py-1">
                <Link
                  to="/admin/dashboard"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-slate-400" />
                  Dashboard Overview
                </Link>
                <Link
                  to="/admin/pricing"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                  Pricing CMS
                </Link>
                <Link
                  to="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-400" />
                  Platform Settings
                </Link>
              </div>
              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
