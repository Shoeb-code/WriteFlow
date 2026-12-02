import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Sparkles,
} from 'lucide-react';

export default function StatisticsCards({ statistics = {} }) {
  const cards = [
    {
      label: 'Total Requests',
      value: statistics.totalRequests || 0,
      description: 'All client submissions',
      to: '/admin/requests',
      icon: FileText,
      iconTone: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'New Requests',
      value: statistics.newRequests || 0,
      description: 'Submitted & unreviewed',
      to: '/admin/requests?status=New',
      icon: Sparkles,
      iconTone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Pending Requests',
      value: statistics.pendingRequests || 0,
      description: 'Awaiting review or client',
      to: '/admin/requests?status=Pending',
      icon: Clock,
      iconTone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'In Progress',
      value: statistics.inProgressRequests || 0,
      description: 'Currently being worked on',
      to: '/admin/requests?status=In%20Progress',
      icon: Loader2,
      iconTone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Completed',
      value: statistics.completedRequests || 0,
      description: 'Delivered & finished work',
      to: '/admin/requests?status=Completed',
      icon: CheckCircle2,
      iconTone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Upcoming Deadlines',
      value: statistics.upcomingDeadlines || 0,
      description: 'Assigned completion dates',
      to: '/admin/requests?deadlines=upcoming',
      icon: CalendarClock,
      iconTone: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <section
      aria-label="Overview statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            to={card.to}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconTone}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3">
              <p className="text-3xl font-bold tracking-tight text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500 group-hover:text-blue-600">
                {card.description}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
