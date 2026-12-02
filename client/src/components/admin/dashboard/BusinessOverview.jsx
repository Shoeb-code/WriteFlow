import { IndianRupee, Layers } from 'lucide-react';
import { formatINR } from '../../../utils/constants';

export default function BusinessOverview({ workload = {} }) {
  const {
    totalPages = 0,
    pagesInProgress = 0,
    pagesCompleted = 0,
    estimatedValue = 0,
    confirmedValue = 0,
  } = workload;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Business Overview</h3>
          <p className="text-xs text-slate-500">
            Page workload &amp; quote totals (Basic ₹8 · Standard ₹12 · Premium ₹15)
          </p>
        </div>
        <Layers className="h-4 w-4 text-slate-400" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
          <p className="text-xs font-medium text-slate-500">Total Pages Requested</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{totalPages}</p>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-blue-50/40 p-4">
          <p className="text-xs font-medium text-blue-700">Pages In Progress</p>
          <p className="mt-1.5 text-2xl font-bold text-blue-700">{pagesInProgress}</p>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-emerald-50/40 p-4">
          <p className="text-xs font-medium text-emerald-700">Pages Completed</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">{pagesCompleted}</p>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Estimated Request Value</p>
          <p className="mt-1.5 flex items-center gap-1 text-2xl font-bold text-slate-900">
            {formatINR(estimatedValue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Calculated from client quotes</p>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-white p-4">
          <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
            <IndianRupee className="h-3 w-3 text-emerald-600" />
            Admin-Confirmed Value
          </p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">{formatINR(confirmedValue)}</p>
          <p className="mt-1 text-[11px] text-slate-400">Confirmed quotes (not payment)</p>
        </div>
      </div>
    </section>
  );
}
