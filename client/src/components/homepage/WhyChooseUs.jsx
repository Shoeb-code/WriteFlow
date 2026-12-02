import {
  BellRing,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FolderArchive,
  MessagesSquare,
  Paperclip,
  Target,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Reveal from './Reveal';

const BENEFITS = [
  {
    title: 'Simple and organized request submission.',
    icon: ClipboardList,
  },
  {
    title: 'Dedicated request tracking.',
    icon: Target,
  },
  {
    title: 'Direct admin communication.',
    icon: MessagesSquare,
  },
  {
    title: 'Clear delivery date assignment.',
    icon: CalendarDays,
  },
  {
    title: 'Centralized request history.',
    icon: FolderArchive,
  },
  {
    title: 'Transparent status updates.',
    icon: BellRing,
  },
];

export default function WhyChooseUs() {
  return (
    <section
      id="why-writeflow"
      aria-labelledby="why-writeflow-heading"
      className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50 py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Dashboard-related Visual */}
        <div className="lg:col-span-6">
          <Reveal>
            <div className="relative rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Centralized Request Record
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    Research &amp; Business Brief #WF-208
                  </h3>
                </div>
                <StatusBadge status="Accepted" />
              </div>

              <div className="mt-5 space-y-4">
                {/* Brief Summary */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <p className="text-xs font-semibold text-slate-500">Submitted Requirements</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    Structured market analysis brief with executive summary, key findings, and
                    citation formatting notes.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
                      <Paperclip className="h-3 w-3 text-slate-400" />
                      project-outline.pdf
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
                      <Paperclip className="h-3 w-3 text-slate-400" />
                      style-notes.docx
                    </span>
                  </div>
                </div>

                {/* Delivery Confirmation + Update */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3.5">
                    <span className="text-[11px] font-medium text-emerald-700">
                      Delivery Date Confirmed
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-900">15 December 2026</p>
                  </div>
                  <div className="rounded-xl border border-blue-200/70 bg-blue-50/60 p-3.5">
                    <span className="text-[11px] font-medium text-blue-700">
                      Latest Status Update
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-900">Scheduled for Drafting</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>All requirements, files, messages, and milestones stay together in one place.</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: Heading + 6 Concise Benefits */}
        <div className="lg:col-span-6">
          <Reveal delay={80}>
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              Why WriteFlow
            </span>
            <h2
              id="why-writeflow-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              A Better Way to Manage Writing Requests
            </h2>

            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <li
                    key={benefit.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-colors hover:border-blue-200"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium leading-snug text-slate-800">
                      {benefit.title}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
