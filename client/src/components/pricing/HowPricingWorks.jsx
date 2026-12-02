import { Info } from 'lucide-react';
import { PRICING_PLANS } from '../../utils/constants';

export default function HowPricingWorks({ plans = PRICING_PLANS, pricingInformation = null }) {
  const planNamesList = plans.map((p) => p.name).join(', ') || 'Basic, Standard, or Premium';

  const steps = [
    {
      step: '01',
      title: 'Choose Your Plan',
      description: `Select from our available tiers: ${planNamesList}.`,
    },
    {
      step: '02',
      title: 'Enter Page Count',
      description: 'Specify the total number of pages required.',
    },
    {
      step: '03',
      title: 'Submit Your Requirements',
      description:
        'Provide your writing category, description, instructions, and preferred delivery date.',
    },
    {
      step: '04',
      title: 'Get Confirmation',
      description:
        'The admin reviews your request, confirms the applicable price and assigns the delivery date.',
    },
  ];

  return (
    <section aria-labelledby="how-pricing-works-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
          Simple Process
        </p>
        <h2
          id="how-pricing-works-heading"
          className="mt-3 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
        >
          How Pricing Works
        </h2>
      </div>

      <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((item) => (
          <li
            key={item.step}
            className="flex flex-col rounded-md border border-[#DFD7CA] bg-white p-6 shadow-xs transition-colors hover:border-slate-400"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#8C7A63]">
              Step {item.step}
            </span>
            <h3 className="mt-3 font-serif text-xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
          </li>
        ))}
      </ol>

      <div className="mx-auto flex max-w-3xl items-start gap-3 rounded-md border border-amber-200/80 bg-amber-50/70 px-5 py-4 text-sm text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p className="leading-relaxed">
          <span className="font-semibold">
            {pricingInformation?.estimateNoticeTitle || 'Estimate Notice'}:
          </span>{' '}
          {pricingInformation?.estimateNoticeBody ||
            'The displayed calculator amount is an estimate. The final payable amount must be confirmed by the admin.'}
        </p>
      </div>
    </section>
  );
}
