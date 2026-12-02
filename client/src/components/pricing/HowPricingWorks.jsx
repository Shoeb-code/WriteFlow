import { CheckCircle2, ClipboardEdit, Hash, Info, Layers } from 'lucide-react';

const STEPS = [
  {
    step: 'Step 1',
    title: 'Choose Your Plan',
    description: 'Select Basic, Standard, or Premium.',
    icon: Layers,
  },
  {
    step: 'Step 2',
    title: 'Enter Page Count',
    description: 'Specify the total number of pages required.',
    icon: Hash,
  },
  {
    step: 'Step 3',
    title: 'Submit Your Requirements',
    description:
      'Provide your writing category, description, instructions, and preferred delivery date.',
    icon: ClipboardEdit,
  },
  {
    step: 'Step 4',
    title: 'Get Confirmation',
    description:
      'The admin reviews your request, confirms the applicable price and assigns the delivery date.',
    icon: CheckCircle2,
  },
];

export default function HowPricingWorks() {
  return (
    <section aria-labelledby="how-pricing-works-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
          Simple Process
        </span>
        <h2
          id="how-pricing-works-heading"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          How Pricing Works
        </h2>
      </div>

      <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.step}
              className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </li>
          );
        })}
      </ol>

      <div className="mx-auto flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-5 py-4 text-sm text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">Estimate Notice:</span> The displayed calculator amount
          is an estimate. The final payable amount must be confirmed by the admin.
        </p>
      </div>
    </section>
  );
}
