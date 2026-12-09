import { Info } from 'lucide-react';
import { SpatialReveal } from '../motion/SpatialPrimitives';

export default function HowPricingWorks({ plans = [], pricingInformation = null }) {
  const planNamesList =
    plans.length > 0 ? plans.map((p) => p.name).join(', ') : 'Basic, Standard, or Premium';

  const steps = [
    {
      step: '01',
      title: 'Choose Your Plan',
      description: `Select from configured tiers: ${planNamesList}.`,
    },
    {
      step: '02',
      title: 'Enter Page Count',
      description: 'Specify total pages needed to preview a transparent per-page estimate.',
    },
    {
      step: '03',
      title: 'Submit Your Brief',
      description: 'Share subject, instructions, reference files, and preferred deadline.',
    },
    {
      step: '04',
      title: 'Admin Confirmation',
      description: 'Our team reviews your brief, confirms final price, and locks the date.',
    },
  ];

  return (
    <section
      aria-labelledby="how-pricing-works-heading"
      className="border-t border-[#E6DFD3] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Simple Process
            </p>
            <h2
              id="how-pricing-works-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              How Pricing Works
            </h2>
          </div>
        </SpatialReveal>

        <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, idx) => (
            <li key={item.step}>
              <SpatialReveal delay={idx * 70}>
                <div className="h-full rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] p-6 transition-colors hover:border-[#9E9382]">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#1E3A5F]">
                    Step {item.step}
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              </SpatialReveal>
            </li>
          ))}
        </ol>

        <SpatialReveal delay={80}>
          <div className="flex items-start gap-3 rounded-sm border border-[#DFD7CA] bg-[#FAF8F5] px-5 py-4 text-sm text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
            <p className="leading-relaxed">
              <span className="font-semibold text-slate-900">
                {pricingInformation?.estimateNoticeTitle || 'Estimate Notice'}:
              </span>{' '}
              {pricingInformation?.estimateNoticeBody ||
                'The displayed calculator amount is an estimate. The final payable amount must be confirmed by the admin.'}
            </p>
          </div>
        </SpatialReveal>
      </div>
    </section>
  );
}
