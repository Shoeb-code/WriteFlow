import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Reveal from './Reveal';

const FAQS = [
  {
    question: 'What is WriteFlow?',
    answer:
      'WriteFlow is an online writing request management platform that connects clients and our editorial team in one structured workspace to submit briefs, exchange messages, and follow progress.',
  },
  {
    question: 'What types of writing requests can I submit?',
    answer:
      'You can submit requests across Academic Writing, Research Writing, Business Writing, Article and Blog Writing, Technical Writing, General Content Writing, or custom Other requirements.',
  },
  {
    question: 'How do I submit a new request?',
    answer:
      'Create an account or sign in, open the New Request form from your dashboard, select your writing category and preferred delivery date, enter your page or word count, describe your requirements, and submit.',
  },
  {
    question: 'Can I upload reference documents?',
    answer:
      'Yes. You can attach up to 5 reference files (such as PDFs, Word documents, outlines, or images) when submitting your request and share additional files inside request messages.',
  },
  {
    question: 'How can I communicate with the admin?',
    answer:
      'Every request includes a built-in conversation thread where you and the admin team can exchange clarifications, feedback, and updates directly inside your dashboard.',
  },
  {
    question: 'How will I know my delivery date?',
    answer:
      'You select a preferred delivery date during submission. Once the admin reviews your request, an assigned delivery date is confirmed and displayed directly on your request card and dashboard.',
  },
  {
    question: 'Can I track my request?',
    answer:
      'Yes. Your dashboard shows the live stage of each request—such as Pending, Under Review, Accepted, In Progress, or Completed—alongside a chronological status history.',
  },
  {
    question: 'Can I submit multiple requests?',
    answer:
      'Yes. You can submit and manage multiple writing requests simultaneously from your personal dashboard, each with its own status, assigned delivery date, files, and message thread.',
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-b border-[#E6DFD3] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
              Frequently Asked Questions
            </p>
            <h2
              id="faq-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Answers to Common Questions
            </h2>
          </div>

          <div className="mt-12 divide-y divide-[#E6DFD3] border-y border-[#E6DFD3]">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const buttonId = `faq-button-${idx}`;

              return (
                <div key={item.question}>
                  <h3 className="m-0">
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => toggleItem(idx)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-slate-900 transition-colors hover:text-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-slate-900' : ''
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
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
