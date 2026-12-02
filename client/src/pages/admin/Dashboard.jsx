import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquare,
  Sparkles,
  Users,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import Loader from '../../components/common/Loader';
import RequestTable from '../../components/requests/RequestTable';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({
    stats: {
      totalRequests: 0,
      pendingRequests: 0,
      inProgressRequests: 0,
      completedRequests: 0,
      newRequests: 0,
      totalClients: 0,
      unreadMessagesCount: 0,
    },
    recentRequests: [],
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await requestService.getAdminDashboard();
        if (active) setDashboard(data);
      } catch (error) {
        if (active) toast.error(error.message || 'Failed to load admin dashboard');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading admin analytics..." />;
  }

  const { stats, recentRequests } = dashboard;

  const primaryStats = [
    {
      label: 'Total Requests',
      value: stats.totalRequests,
      icon: FileText,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Pending Requests',
      value: stats.pendingRequests,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'In Progress',
      value: stats.inProgressRequests,
      icon: Loader2,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Completed',
      value: stats.completedRequests,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'New (Last 7d)',
      value: stats.newRequests,
      icon: Sparkles,
      tone: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Editorial Operations Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor incoming client writing requests, assign delivery deadlines, and respond to inquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/clients"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Users className="h-4 w-4 text-slate-500" />
            {stats.totalClients} Clients
          </Link>
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 sm:text-sm"
          >
            Manage All Requests
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* 5 Core Dashboard Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {primaryStats.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Secondary Quick Indicators */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Under Review</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{stats.underReviewRequests || 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Awaiting Client Response</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {stats.awaitingResponseRequests || 0}
          </p>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">Unread Client Messages</p>
            <p className="mt-1 text-xl font-bold text-blue-600">{stats.unreadMessagesCount || 0}</p>
          </div>
          <MessageSquare className="h-5 w-5 text-blue-600" />
        </div>
      </section>

      {/* Recent Requests Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Latest Client Submissions</h3>
            <p className="text-xs text-slate-500">Most recently submitted writing requests</p>
          </div>
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Open full queue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <RequestTable
          requests={recentRequests}
          isAdmin
          basePath="/admin/requests"
          emptyTitle="No client requests submitted yet"
          emptyDescription="Incoming writing requests from registered clients will appear here."
        />
      </section>
    </div>
  );
}
