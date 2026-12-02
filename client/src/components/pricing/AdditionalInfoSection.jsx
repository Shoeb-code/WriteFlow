import {
  Calendar,
  CreditCard,
  FileText,
  IndianRupee,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { WORDS_PER_PAGE } from '../../utils/constants';

const INFO_ITEMS = [
  {
    title: 'Page Definition',
    description: `One page is initially defined as approximately ${WORDS_PER_PAGE} words, and this threshold remains configurable by the admin.`,
    icon: FileText,
  },
  {
    title: 'Pricing Transparency',
    description:
      'The calculator shows an estimated amount based on the selected plan and page count so you can budget clearly before submitting.',
    icon: IndianRupee,
  },
  {
    title: 'Additional Requirements',
    description:
      'Special formatting, extensive research, or unusually complex requirements may need a separate quotation after review.',
    icon: SlidersHorizontal,
  },
  {
    title: 'Delivery Date',
    description:
      'You provide a preferred delivery date when submitting your request, and the admin confirms the actual assigned delivery date.',
    icon: Calendar,
  },
  {
    title: 'Revisions',
    description:
      'Any applicable revision terms are clearly communicated and confirmed in your request thread before a request is accepted.',
    icon: RefreshCw,
  },
  {
    title: 'Payment',
    description:
      'Payment instructions are provided only once a request is reviewed and confirmed when the payment step is active for your order.',
    icon: CreditCard,
  },
];

export default function AdditionalInfoSection() {
  return (
    <section aria-labelledby="additional-info-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
          Order Guidelines
        </span>
        <h2
          id="additional-info-heading"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Things You Should Know Before Ordering
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {INFO_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-colors hover:border-blue-200"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
