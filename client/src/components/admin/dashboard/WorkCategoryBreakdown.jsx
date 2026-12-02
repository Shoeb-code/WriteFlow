import { Link } from 'react-router-dom';
import { ArrowRight, FolderKanban } from 'lucide-react';

export default function WorkCategoryBreakdown({ workCategories = [] }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Work Categories</h3>
          <p className="text-xs text-slate-500">
            Click any category to filter the request queue
          </p>
        </div>
        <FolderKanban className="h-4 w-4 text-slate-400" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {workCategories.map((item) => (
          <Link
            key={item.category}
            to={`/admin/requests?workType=${encodeURIComponent(item.category)}`}
            className="group rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/30"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">
                {item.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                {item.count}
                <ArrowRight className="h-3 w-3 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <span className="w-9 text-right font-mono text-[11px] font-medium text-slate-500">
                {item.percentage}%
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
