import { Link } from 'react-router-dom';
import {
  CalendarClock,
  ClipboardList,
  IndianRupee,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';

const ACTIONS = [
  {
    label: 'View New Requests',
    to: '/admin/requests?status=New',
    icon: Sparkles,
  },
  {
    label: 'View All Requests',
    to: '/admin/requests',
    icon: ClipboardList,
  },
  {
    label: 'Check Upcoming Deadlines',
    to: '/admin/deadlines',
    icon: CalendarClock,
  },
  {
    label: 'View All Clients',
    to: '/admin/clients',
    icon: Users,
  },
  {
    label: 'Manage Reviews',
    to: '/admin/reviews',
    icon: Star,
  },
  {
    label: 'Manage Pricing',
    to: '/admin/pricing',
    icon: IndianRupee,
  },
];

export default function QuickActions() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h3 className="text-base font-semibold text-slate-900">Quick Actions</h3>
      <p className="mt-0.5 text-xs text-slate-500">Jump directly to common management tasks</p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <Icon className="h-4 w-4 shrink-0 text-blue-600" />
              <span>{action.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
