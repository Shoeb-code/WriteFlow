import { Bell, Calendar, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';

export default function DashboardHeader({
  attentionCount = 0,
  refreshing = false,
  onRefresh,
}) {
  const { user } = useAuth();
  const formattedToday = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Calendar className="h-3.5 w-3.5 text-blue-600" />
          <span>{formattedToday}</span>
        </div>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
          Welcome back, Admin
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Here&apos;s an overview of your writing requests, ongoing work, and upcoming deadlines.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/admin/requests?status=New"
          title={`${attentionCount} item(s) awaiting attention`}
          className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          aria-label="View new notifications"
        >
          <Bell className="h-4 w-4" />
          {attentionCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
              {attentionCount > 99 ? '99+' : attentionCount}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
        >
          <RefreshCw className={`h-4 w-4 text-blue-600 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>

        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-slate-900">{user?.name || 'Admin'}</p>
            <p className="text-[11px] text-slate-500">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
