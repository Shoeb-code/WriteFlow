import { WORDS_PER_PAGE } from '../../utils/constants';
import { SpatialReveal } from '../motion/SpatialPrimitives';

const DEFAULT_INFO_ITEMS = [
  {
    title: 'Page Definition',
    description: `One page is initially defined as approximately ${WORDS_PER_PAGE} words, and this threshold remains configurable by the admin.`,
  },
  {
    title: 'Pricing Transparency',
    description:
      'The calculator shows an estimated amount based on the selected plan and page count so you can plan clearly before submitting.',
  },
  {
    title: 'Additional Requirements',
    description:
      'Special formatting, extensive research, or unusually complex requirements may need a separate quotation after review.',
  },
  {
    title: 'Delivery Date',
    description:
      'You provide a preferred delivery date when submitting your request, and the admin confirms the actual assigned delivery date.',
  },
  {
    title: 'Revisions',
    description:
      'Any applicable revision terms are clearly communicated and confirmed before a request is accepted.',
  },
  {
    title: 'Payment',
    description:
      'Payment instructions are provided only once a request is reviewed and confirmed when the payment flow is active for your order.',
  },
];

export default function AdditionalInfoSection({ pricingInformation = null }) {
  const items =
    Array.isArray(pricingInformation?.guidelineCards) &&
    pricingInformation.guidelineCards.length > 0
      ? pricingInformation.guidelineCards
      : DEFAULT_INFO_ITEMS;

  return (
    <section
      aria-labelledby="additional-info-heading"
      className="border-t border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Order Guidelines
            </p>
            <h2
              id="additional-info-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Things You Should Know Before Ordering
            </h2>
          </div>
        </SpatialReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <SpatialReveal key={item.id || item.title || idx} delay={(idx % 3) * 60}>
              <div className="h-full rounded-sm border border-[#DFD7CA] bg-white p-6 transition-colors hover:border-[#9E9382]">
                <span className="font-mono text-[11px] font-semibold text-[#8C7A63]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-serif text-xl font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            </SpatialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
