import { Link } from 'react-router-dom';
import { Calendar, CalendarClock } from 'lucide-react';
import StatusBadge from '../../common/StatusBadge';
import { formatDate } from '../../../utils/formatDate';

const URGENCY_STYLES = {
  overdue: 'border-rose-200 bg-rose-50 text-rose-700',
  today: 'border-amber-200 bg-amber-50 text-amber-700',
  tomorrow: 'border-orange-200 bg-orange-50 text-orange-700',
  week: 'border-blue-200 bg-blue-50 text-blue-700',
  upcoming: 'border-slate-200 bg-slate-100 text-slate-700',
};

export default function UpcomingDeadlines({ deadlines = [] }) {
  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Upcoming Work &amp; Deadlines</h3>
          <p className="text-xs text-slate-500">
            Admin-assigned completion dates sorted nearest first
          </p>
        </div>

        <Link
          to="/admin/deadlines"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Calendar className="h-3.5 w-3.5 text-blue-600" />
          View Calendar
        </Link>
      </div>

      {deadlines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <CalendarClock className="h-7 w-7 text-slate-300" />
          <p className="mt-2.5 text-sm font-medium text-slate-700">
            No confirmed deadlines scheduled
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Assign completion dates inside Request Details to track upcoming deliveries.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {deadlines.map((item) => {
            const badgeCls =
              URGENCY_STYLES[item.deadlineIndicator?.key] || URGENCY_STYLES.upcoming;
            return (
              <li key={item._id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/requests/${item.referenceId}`}
                        className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                      >
                        {item.referenceId}
                      </Link>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeCls}`}
                      >
                        {item.deadlineIndicator?.label || 'Upcoming'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {item.clientName} ·{' '}
                      <span className="font-normal text-slate-600">
                        {item.workCategory} ({item.pages}p)
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900">
                      {formatDate(item.assignedCompletionDate)}
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={item.status} />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
