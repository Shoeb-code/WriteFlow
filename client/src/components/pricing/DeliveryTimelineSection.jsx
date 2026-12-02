import { CalendarClock, Info } from 'lucide-react';
import { DELIVERY_TIMELINE_ESTIMATES } from '../../utils/constants';

export default function DeliveryTimelineSection({ timeline = DELIVERY_TIMELINE_ESTIMATES }) {
  const rows =
    Array.isArray(timeline) && timeline.length > 0 ? timeline : DELIVERY_TIMELINE_ESTIMATES;

  return (
    <section aria-labelledby="delivery-timeline-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
          Turnaround Guide
        </p>
        <h2
          id="delivery-timeline-heading"
          className="mt-3 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
        >
          Estimated Delivery Timeline
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Typical delivery windows based on project length. Actual completion dates are reviewed and
          assigned by the admin.
        </p>
      </div>

      <div className="mx-auto max-w-3xl overflow-hidden rounded-md border border-[#DFD7CA] bg-white shadow-xs">
        <div className="divide-y divide-[#EFECE6]">
          <div className="grid grid-cols-2 bg-[#F3EFE8] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
            <span>Page Volume</span>
            <span className="text-right">Estimated Delivery Time</span>
          </div>
          {rows.map((row) => (
            <div
              key={row.id || row.range || row.rangeLabel}
              className="grid grid-cols-2 items-center px-6 py-4 text-sm transition-colors hover:bg-[#FAF8F5]"
            >
              <span className="font-medium text-slate-900">{row.range || row.rangeLabel}</span>
              <span className="inline-flex items-center justify-end gap-2 font-semibold text-[#1E3A5F]">
                <CalendarClock className="h-4 w-4 text-[#8C7A63]" />
                {row.estimate || row.estimateText}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-2.5 border-t border-[#E6DFD3] bg-[#FAF8F5] px-6 py-3.5 text-xs text-slate-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C7A63]" />
          <span>
            Exact delivery depends on topic complexity, subject depth, and admin workload.
          </span>
        </div>
      </div>
    </section>
  );
}
