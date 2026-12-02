import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requestService';
import { formatRelativeTime } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import RequestTable from '../../components/requests/RequestTable';
import StatusBadge from '../../components/common/StatusBadge';

export default function ClientDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    requests: [],
    stats: { total: 0, pending: 0, inProgress: 0, completed: 0 },
    latestMessages: [],
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await requestService.getMyRequests({ limit: 5 });
        if (active) setData(res);
      } catch (error) {
        if (active) toast.error(error.message || 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading your writing workspace..." />;
  }

  const statCards = [
    {
      label: 'Total Requests',
      value: data.stats?.total || 0,
      icon: FileText,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Pending Review',
      value: data.stats?.pending || 0,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'In Progress',
      value: data.stats?.inProgress || 0,
      icon: Loader2,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Completed',
      value: data.stats?.completed || 0,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track your writing briefs, review assigned delivery dates, and collaborate with our editorial team.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/client/pricing"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <Calculator className="h-4 w-4 text-blue-600" />
            Pricing &amp; Plans
          </Link>
          <Link
            to="/client/requests/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <FilePlus2 className="h-4 w-4" />
            Submit New Request
          </Link>
        </div>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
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
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Requests */}
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Recent Requests</h3>
            <Link
              to="/client/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View all requests
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <RequestTable
            requests={data.requests}
            basePath="/client/requests"
            emptyTitle="No writing requests yet"
            emptyDescription="Submit your first writing brief to get started."
          />
        </section>

        {/* Latest Admin Messages */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Latest Admin Messages</h3>
            <MessageSquare className="h-4 w-4 text-slate-400" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
            {data.latestMessages?.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">No messages yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Responses and clarification questions from our team will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.latestMessages.map((msg) => (
                  <li key={msg._id}>
                    <Link
                      to={`/client/requests/${msg.request?.requestId}`}
                      className="block p-4 transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-600">
                          {msg.request?.requestId}
                        </span>
                        <div className="flex items-center gap-2">
                          {!msg.isRead && (
                            <span className="h-2 w-2 rounded-full bg-blue-600" title="Unread" />
                          )}
                          <span className="text-[11px] text-slate-400">
                            {formatRelativeTime(msg.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-800">
                        {msg.request?.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {msg.message || 'Sent an attachment'}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-slate-400">
                          From {msg.sender?.name || 'Admin'}
                        </span>
                        {msg.request?.status && <StatusBadge status={msg.request.status} />}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
