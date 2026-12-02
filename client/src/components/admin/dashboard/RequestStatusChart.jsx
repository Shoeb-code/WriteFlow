import { useState } from 'react';
import { PieChart } from 'lucide-react';

const STATUS_COLORS = {
  New: '#0284c7',
  'Under Review': '#4f46e5',
  'Awaiting Client Confirmation': '#ea580c',
  Accepted: '#0d9488',
  'In Progress': '#2563eb',
  Completed: '#059669',
  Rejected: '#e11d48',
};

export default function RequestStatusChart({ statusBreakdown = [] }) {
  const [hoveredStatus, setHoveredStatus] = useState(null);

  const total = statusBreakdown.reduce((acc, item) => acc + (item.count || 0), 0);
  const activeItem = statusBreakdown.find((item) => item.status === hoveredStatus);

  // Build SVG doughnut segments (circumference = 2 * pi * r)
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const segments = statusBreakdown
    .filter((item) => item.count > 0)
    .map((item) => {
      const fraction = total > 0 ? item.count / total : 0;
      const strokeLength = fraction * circumference;
      const offset = cumulativeOffset;
      cumulativeOffset += strokeLength;
      return {
        ...item,
        color: STATUS_COLORS[item.status] || '#64748b',
        strokeDasharray: `${strokeLength} ${circumference - strokeLength}`,
        strokeDashoffset: -offset,
        percentage: Math.round(fraction * 100),
      };
    });

  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Requests by Status</h3>
          <p className="text-xs text-slate-500">Live distribution across workflow stages</p>
        </div>
        <PieChart className="h-4 w-4 text-slate-400" />
      </div>

      {total === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <PieChart className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">No request data yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Status breakdown will render automatically once requests arrive.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
          {/* Doughnut SVG */}
          <div className="relative mx-auto flex h-44 w-44 items-center justify-center sm:col-span-5">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="22"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.status}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hoveredStatus === seg.status ? '26' : '22'}
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHoveredStatus(seg.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold text-slate-900">
                {activeItem ? activeItem.count : total}
              </span>
              <span className="max-w-[85px] truncate text-[11px] font-medium text-slate-500">
                {activeItem ? activeItem.status : 'Total'}
              </span>
            </div>
          </div>

          {/* Legend */}
          <ul className="space-y-2 sm:col-span-7">
            {statusBreakdown.map((item) => {
              const color = STATUS_COLORS[item.status] || '#64748b';
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <li
                  key={item.status}
                  onMouseEnter={() => setHoveredStatus(item.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                    hoveredStatus === item.status ? 'bg-slate-50' : ''
                  }`}
                >
                  <span className="flex items-center gap-2 text-slate-700">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium">{item.status}</span>
                  </span>
                  <span className="font-semibold text-slate-900">
                    {item.count}{' '}
                    <span className="font-normal text-slate-400">({pct}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
