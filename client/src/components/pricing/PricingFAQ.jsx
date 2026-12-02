import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { WORDS_PER_PAGE } from '../../utils/constants';

const PRICING_FAQS = [
  {
    question: 'How does per-page pricing work?',
    answer:
      'WriteFlow estimates project cost by multiplying your requested number of pages by the per-page rate of your chosen plan (₹8 for Basic, ₹12 for Standard, or ₹15 for Premium).',
  },
  {
    question: 'What is included in the ₹8 Basic plan?',
    answer:
      'The Basic plan includes basic writing assistance, standard formatting, clear document structure, direct client-admin communication, request status tracking, and admin-assigned delivery dates.',
  },
  {
    question: 'What is the difference between Standard and Premium?',
    answer:
      'Standard (₹12/page) adds more detailed content structuring, enhanced formatting, additional requirement clarification, and priority request review. Premium (₹15/page) builds on Standard with advanced content structuring, detailed formatting requirements, dedicated request coordination, priority handling, and dedicated communication support.',
  },
  {
    question: 'How is the total price calculated?',
    answer:
      'The calculator computes Estimated Total = Number of Pages × Selected Plan Rate (for example, 10 pages on Standard at ₹12/page equals ₹120). Special complexity or extensive research requirements are reviewed by the admin before confirming the final payable amount.',
  },
  {
    question: 'What is considered one page?',
    answer: `One page is initially counted as approximately ${WORDS_PER_PAGE} words, and this page definition can be configured by the admin as needed.`,
  },
  {
    question: 'How long will my request take to complete?',
    answer:
      'Illustrative estimates range from 1–2 days for 1–5 pages up to 5–7 days for 21–30 pages, while 30+ page requests are scheduled individually. Exact turnaround depends on page count, category, complexity, and workload, and your confirmed delivery date is assigned by the admin in your dashboard.',
  },
  {
    question: 'Is the calculator estimate final before admin review?',
    answer:
      'No. The calculator provides a transparent estimate to help you plan. Your final payable price and delivery date are confirmed by the admin after reviewing your submitted requirements.',
  },
];

export default function PricingFAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section aria-labelledby="pricing-faq-heading" className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
          Pricing FAQ
        </span>
        <h2
          id="pricing-faq-heading"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Frequently Asked Questions
        </h2>
      </div>

      <div className="space-y-3">
        {PRICING_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `pricing-faq-panel-${idx}`;
          const buttonId = `pricing-faq-btn-${idx}`;

          return (
            <div
              key={item.question}
              className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                isOpen
                  ? 'border-blue-200 shadow-sm'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <h3 className="m-0">
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => toggleItem(idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-slate-900 sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-all duration-300 ease-in-out motion-reduce:transition-none ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="border-t border-slate-100 px-6 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
