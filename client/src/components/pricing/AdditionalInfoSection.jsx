import { WORDS_PER_PAGE } from '../../utils/constants';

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
      'Any applicable revision terms are clearly communicated and confirmed in your request thread before a request is accepted.',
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
    <section aria-labelledby="additional-info-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
          Order Guidelines
        </p>
        <h2
          id="additional-info-heading"
          className="mt-3 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
        >
          Things You Should Know Before Ordering
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <div
            key={item.id || item.title || idx}
            className="rounded-md border border-[#DFD7CA] bg-white p-6 transition-colors hover:border-slate-400"
          >
            <span className="font-mono text-[11px] font-semibold text-[#8C7A63]">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-2 font-serif text-lg font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
