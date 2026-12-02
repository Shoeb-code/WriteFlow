import { ArrowRight, Check, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import Reveal from './Reveal';

const CONVERSATION = [
  {
    sender: 'Client',
    role: 'client',
    time: '10:14 AM',
    text: 'Hi, I need help with a technical article of approximately 2,000 words.',
  },
  {
    sender: 'Admin',
    role: 'admin',
    time: '10:28 AM',
    text: 'Thanks for submitting your request. We have reviewed your requirements and assigned a delivery date of 15 December.',
  },
  {
    sender: 'Client',
    role: 'client',
    time: '10:32 AM',
    text: "Thank you! I'll keep track of the progress through my dashboard.",
  },
];

const STATUS_STAGES = [
  { label: 'Submitted', state: 'done' },
  { label: 'Under Review', state: 'done' },
  { label: 'Accepted', state: 'done' },
  { label: 'In Progress', state: 'current' },
  { label: 'Completed', state: 'upcoming' },
];

export default function CommunicationPreview() {
  return (
    <section aria-labelledby="communication-heading" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              <MessageSquare className="h-3.5 w-3.5" />
              Direct Communication
            </span>
            <h2
              id="communication-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Stay Connected Throughout the Process
            </h2>
          </div>

          <div className="mt-12 overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-50/70 shadow-lg shadow-slate-900/5">
            {/* Request Status Timeline Bar */}
            <div className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Request Lifecycle
                </span>
                <span className="text-xs font-medium text-blue-600">
                  Assigned Delivery: 15 December
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {STATUS_STAGES.map((stage, idx) => {
                  const isDone = stage.state === 'done';
                  const isCurrent = stage.state === 'current';
                  return (
                    <div key={stage.label} className="flex items-center gap-2 sm:gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : isCurrent
                              ? 'border-blue-200 bg-blue-600 text-white shadow-xs'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isDone ? (
                          <Check className="h-3 w-3" />
                        ) : isCurrent ? (
                          <Clock className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 opacity-50" />
                        )}
                        {stage.label}
                      </span>
                      {idx < STATUS_STAGES.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Conversation Thread */}
            <div className="space-y-4 p-5 sm:p-8">
              {CONVERSATION.map((msg, idx) => {
                const isAdmin = msg.role === 'admin';
                return (
                  <div
                    key={idx}
                    className={`flex ${isAdmin ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-lg rounded-2xl px-5 py-4 shadow-xs ${
                        isAdmin
                          ? 'border border-slate-200 bg-white text-slate-800'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px]">
                        <span
                          className={`font-semibold ${
                            isAdmin ? 'text-blue-600' : 'text-blue-100'
                          }`}
                        >
                          {msg.sender}
                        </span>
                        <span className={isAdmin ? 'text-slate-400' : 'text-blue-100/80'}>
                          {msg.time}
                        </span>
                      </div>
                      <p
                        className={`mt-1.5 text-sm leading-relaxed ${
                          isAdmin ? 'text-slate-700' : 'text-white'
                        }`}
                      >
                        &ldquo;{msg.text}&rdquo;
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
