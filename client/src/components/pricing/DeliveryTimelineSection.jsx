import { CalendarClock, Info } from 'lucide-react';
import { DELIVERY_TIMELINE_ESTIMATES } from '../../utils/constants';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { ParallaxFrame, SpatialReveal } from '../motion/SpatialPrimitives';

export default function DeliveryTimelineSection({ timeline = DELIVERY_TIMELINE_ESTIMATES }) {
  const rows =
    Array.isArray(timeline) && timeline.length > 0 ? timeline : DELIVERY_TIMELINE_ESTIMATES;

  return (
    <section
      aria-labelledby="delivery-timeline-heading"
      className="border-t border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <SpatialReveal className="space-y-6">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Turnaround Guide
            </p>
            <h2
              id="delivery-timeline-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              When Can You Expect Your Work?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Illustrative windows depend on page count, topic complexity, formatting requirements,
              and workload. Actual dates are confirmed by the admin after review.
            </p>
          </div>

          <ParallaxFrame
            src={STUDIO_MEDIA.technical}
            alt="Technical layout sheets arranged cleanly beside a laptop"
            className="rounded-sm"
            imgClassName="aspect-[16/10] w-full object-cover"
            parallaxOffset={14}
          />
          </SpatialReveal>
        </div>

        <div className="lg:col-span-7">
          <SpatialReveal delay={80}>
          <div className="overflow-hidden rounded-sm border border-[#DFD7CA] bg-white shadow-xs">
            <div className="divide-y divide-[#EFECE6]">
              <div className="grid grid-cols-2 bg-[#F3EFE8] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                <span>Page Volume</span>
                <span className="text-right">Estimated Delivery Window</span>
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
                Your confirmed delivery date is reviewed and assigned directly by the WriteFlow
                admin.
              </span>
            </div>
          </div>
          </SpatialReveal>
        </div>
      </div>
    </section>
  );
}
