import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { WORDS_PER_PAGE } from '../../utils/constants';
import { EDITORIAL_EASE, SpatialReveal } from '../motion/SpatialPrimitives';

const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    question: 'How does per-page pricing work?',
    answer:
      'WriteFlow estimates project cost by multiplying your requested number of pages by the per-page rate of your chosen plan.',
  },
  {
    id: 'faq-2',
    question: 'What is included in the Basic plan?',
    answer:
      'The Basic plan includes basic writing assistance, standard formatting, clear document structure, direct communication, status tracking, and admin-assigned delivery dates.',
  },
  {
    id: 'faq-3',
    question: 'What is the difference between Standard and Premium?',
    answer:
      'Standard adds detailed content structuring, enhanced formatting, and priority request review. Premium builds on Standard with advanced structuring, detailed formatting requirements, and dedicated coordination.',
  },
  {
    id: 'faq-4',
    question: 'How is the total price calculated?',
    answer:
      'The calculator computes Estimated Total = Number of Pages × Selected Plan Rate. Special complexity or extensive research requirements are reviewed by the admin before confirming final pricing.',
  },
  {
    id: 'faq-5',
    question: 'What is considered one page?',
    answer: `One page is initially counted as approximately ${WORDS_PER_PAGE} words, and this page definition remains configurable by the admin.`,
  },
  {
    id: 'faq-6',
    question: 'How long will my request take to complete?',
    answer:
      'Indicative turnaround depends on page count, category, complexity, and workload, and your confirmed delivery date is assigned after admin review.',
  },
];

export default function PricingFAQ({ faqs = null }) {
  const [openIndex, setOpenIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const items = Array.isArray(faqs) && faqs.length > 0 ? faqs : DEFAULT_FAQS;

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section
      aria-labelledby="pricing-faq-heading"
      className="border-t border-[#E6DFD3] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl space-y-10 px-4 sm:px-6 lg:px-8">
        <SpatialReveal>
          <div className="text-center">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
              Pricing FAQ
            </p>
            <h2
              id="pricing-faq-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Frequently Asked Questions
            </h2>
          </div>
        </SpatialReveal>

        <div className="divide-y divide-[#E6DFD3] border-y border-[#E6DFD3]">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `pricing-faq-panel-${idx}`;
            const buttonId = `pricing-faq-btn-${idx}`;

            return (
              <div key={item.id || item.question}>
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-medium text-slate-900 transition-colors hover:text-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#1E3A5F]' : ''
                      }`}
                    />
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
