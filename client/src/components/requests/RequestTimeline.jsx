import { CheckCircle2, Clock } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime } from '../../utils/formatDate';

export default function RequestTimeline({ history = [] }) {
  if (!history.length) {
    return <p className="text-sm text-slate-500">No status activity recorded yet.</p>;
  }

  const ordered = [...history].reverse();

  return (
    <ol className="relative space-y-5 border-l border-slate-200 pl-5">
      {ordered.map((entry, idx) => (
        <li key={entry._id || idx} className="relative">
          <span
            className={`absolute -left-[27px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white ${
              idx === 0 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {idx === 0 ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={entry.status} />
            <span className="text-xs text-slate-400">{formatDateTime(entry.changedAt)}</span>
          </div>

          {entry.note && <p className="mt-1.5 text-sm text-slate-700">{entry.note}</p>}

          {(entry.changedBy || entry.changedByLabel) && (
            <p className="mt-1 text-xs text-slate-400">
              Updated by{' '}
              {entry.changedBy
                ? `${entry.changedBy.name} (${entry.changedBy.role})`
                : entry.changedByLabel}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
