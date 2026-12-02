import { Bell, Menu, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar({ onMenuClick, title, actionLink, actionLabel }) {
  const { user, unreadMessagesCount } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-semibold text-slate-900 sm:text-lg">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {actionLink && actionLabel && (
          <Link
            to={actionLink}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700 sm:text-sm"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">{actionLabel}</span>
            <span className="sm:hidden">New</span>
          </Link>
        )}

        <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600">
          <Bell className="h-4 w-4" />
          {unreadMessagesCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
              {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
            </span>
          )}
        </div>

        <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-slate-800">{user?.name}</p>
            <p className="text-[11px] capitalize text-slate-500">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
