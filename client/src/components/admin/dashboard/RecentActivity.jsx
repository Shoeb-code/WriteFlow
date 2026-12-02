import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { formatDateTime } from '../../../utils/formatDate';

export default function RecentActivity({ activities = [] }) {
  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent Activity</h3>
          <p className="text-xs text-slate-500">Live audit log from requests and reviews</p>
        </div>
        <Activity className="h-4 w-4 text-slate-400" />
      </div>

      {activities.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <Activity className="h-7 w-7 text-slate-300" />
          <p className="mt-2.5 text-sm font-medium text-slate-700">No activity recorded yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Status changes, assigned deadlines, and review events will appear here.
          </p>
        </div>
      ) : (
        <ol className="mt-4 space-y-4 border-l border-slate-200 pl-4">
          {activities.map((item) => (
            <li key={item.id} className="relative text-xs">
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-slate-800">{item.description}</p>
                {item.referenceId && (
                  <Link
                    to={`/admin/requests/${item.referenceId}`}
                    className="font-mono font-semibold text-blue-600 hover:underline"
                  >
                    {item.referenceId}
                  </Link>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {formatDateTime(item.timestamp)} · {item.actor}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
