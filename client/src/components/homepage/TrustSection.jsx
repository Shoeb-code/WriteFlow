import { CalendarClock, ClipboardCheck, LayoutList, MessageSquareText } from 'lucide-react';
import Reveal from './Reveal';

const VALUE_PROPS = [
  {
    title: 'Easy Submission',
    description: 'Submit your requirements in a few simple steps.',
    icon: ClipboardCheck,
  },
  {
    title: 'Clear Communication',
    description: 'Stay connected with the team throughout the process.',
    icon: MessageSquareText,
  },
  {
    title: 'Deadline Visibility',
    description: 'Know your expected delivery date.',
    icon: CalendarClock,
  },
  {
    title: 'Organized Tracking',
    description: 'Manage all your requests from one dashboard.',
    icon: LayoutList,
  },
];

export default function TrustSection() {
  return (
    <section
      aria-labelledby="trust-heading"
      className="border-b border-slate-200/80 bg-slate-50/80 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="trust-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Everything You Need to Manage Your Writing Requests
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
