import { Activity, CalendarCheck2, FilePlus2, UserPlus } from 'lucide-react';
import Reveal from './Reveal';

const STEPS = [
  {
    number: '01',
    title: 'Create Your Account',
    description: 'Register on WriteFlow and access your personal dashboard.',
    icon: UserPlus,
  },
  {
    number: '02',
    title: 'Submit Your Request',
    description:
      'Describe your writing requirements, category, word count, and preferred deadline.',
    icon: FilePlus2,
  },
  {
    number: '03',
    title: 'Review and Confirmation',
    description:
      'Our admin team reviews your request, communicates with you, and assigns a delivery date.',
    icon: CalendarCheck2,
  },
  {
    number: '04',
    title: 'Track Your Progress',
    description: 'Follow request updates, view messages, and check your delivery status.',
    icon: Activity,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              How It Works
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Getting Started Is Simple
            </h2>
          </div>

          <div className="relative mt-14">
            {/* Horizontal Timeline Connector (Desktop) */}
            <div
              aria-hidden="true"
              className="absolute left-[12.5%] right-[12.5%] top-9 hidden h-0.5 bg-gradient-to-r from-blue-200 via-indigo-200 to-blue-200 lg:block"
            />

            <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.number}
                    className="relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold tracking-wider text-slate-400">
                        STEP {step.number}
                      </span>
                    </div>

                    <h3 className="mt-5 text-base font-semibold text-slate-900">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
