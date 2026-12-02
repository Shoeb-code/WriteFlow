import { CalendarClock, Clock, Info, Layers, LayoutDashboard } from 'lucide-react';
import { DELIVERY_TIMELINE_ESTIMATES } from '../../utils/constants';

const DEPENDENCY_FACTORS = [
  'Total number of pages',
  'Writing category',
  'Complexity of requirements',
  'Availability and workload',
  'Additional formatting or research requirements',
];

export default function DeliveryTimelineSection() {
  return (
    <section
      aria-labelledby="delivery-timeline-heading"
      className="rounded-md border border-[#DFD7CA] bg-white p-6 shadow-xs sm:p-10"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Explanation */}
        <div className="space-y-5 lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            <CalendarClock className="h-3.5 w-3.5" />
            Delivery Estimates
          </p>

          <h2
            id="delivery-timeline-heading"
            className="font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
          >
            When Can You Expect Your Work?
          </h2>

          <p className="text-sm leading-relaxed text-slate-600">
            Estimated delivery timelines help you plan ahead. Actual turnaround depends on several
            project factors reviewed by our team:
          </p>

          <ul className="space-y-2.5 text-sm text-slate-700">
            {DEPENDENCY_FACTORS.map((factor) => (
              <li key={factor} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E3A5F]" />
                <span>{factor}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-md border border-[#DFD7CA] bg-[#FAF8F5] p-4 text-xs leading-relaxed text-slate-700">
            <div className="flex items-start gap-2.5">
              <LayoutDashboard className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
              <p className="font-medium text-slate-800">
                Your confirmed delivery date will be visible in your personal dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* Right Illustrative Estimates Table */}
        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-md border border-[#DFD7CA] bg-[#FAF8F5]">
            <div className="flex items-center justify-between border-b border-[#E6DFD3] bg-[#F3EFE8] px-5 py-3.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Illustrative Turnaround Guide
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                Indicative Only
              </span>
            </div>

            <div className="divide-y divide-[#E6DFD3] bg-white">
              {DELIVERY_TIMELINE_ESTIMATES.map((row) => (
                <div
                  key={row.range}
                  className="flex items-center justify-between gap-4 px-5 py-4 text-sm"
                >
                  <div className="flex items-center gap-2.5 font-semibold text-slate-900">
                    <Layers className="h-4 w-4 text-[#1E3A5F]" />
                    <span>{row.range}</span>
                  </div>
                  <span
                    className={`rounded-sm px-3 py-1 text-xs font-semibold ${
                      row.maxDays === null
                        ? 'bg-[#F3EFE8] text-slate-700'
                        : 'bg-[#EEF2F6] text-[#1E3A5F]'
                    }`}
                  >
                    {row.estimate}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <span>
              These timelines are indicative estimates, not guaranteed deadlines. The final
              delivery date is assigned and confirmed by the admin after reviewing your request.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
