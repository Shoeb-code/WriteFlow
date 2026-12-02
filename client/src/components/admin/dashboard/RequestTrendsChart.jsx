import { BarChart3 } from 'lucide-react';

const RANGES = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'year', label: 'This year' },
];

export default function RequestTrendsChart({
  requestTrends = { range: '30d', points: [] },
  onRangeChange,
  loading = false,
}) {
  const points = requestTrends.points || [];
  const activeRange = requestTrends.range || '30d';
  const maxCount = Math.max(1, ...points.map((p) => p.count || 0));
  const totalInRange = points.reduce((acc, p) => acc + (p.count || 0), 0);

  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Request Trends</h3>
          <p className="text-xs text-slate-500">
            {totalInRange} request{totalInRange === 1 ? '' : 's'} received in selected window
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              disabled={loading}
              onClick={() => onRangeChange(r.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                activeRange === r.id
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <BarChart3 className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">
            No requests recorded for this period
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try switching to a broader range or wait for new client submissions.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex h-44 items-end gap-2 border-b border-slate-200 px-1 pb-2">
            {points.map((pt) => {
              const heightPct = Math.max(8, Math.round((pt.count / maxCount) * 100));
              return (
                <div
                  key={pt.date}
                  className="group relative flex flex-1 flex-col items-center justify-end h-full"
                >
                  <span className="mb-1 text-[10px] font-semibold text-slate-600 opacity-0 transition-opacity group-hover:opacity-100">
                    {pt.count}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`${pt.date}: ${pt.count} request(s)`}
                    className="w-full max-w-[32px] rounded-t-md bg-blue-600/85 transition-colors group-hover:bg-blue-700"
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 overflow-x-auto text-[10px] font-medium text-slate-400">
            {points.map((pt) => (
              <span key={pt.date} className="flex-1 text-center truncate">
                {pt.date}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
