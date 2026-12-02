import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Reveal from './Reveal';

const FAQS = [
  {
    question: 'What is WriteFlow?',
    answer:
      'WriteFlow is an online writing request management platform that lets clients submit structured writing requirements, communicate directly with the admin team, and track progress and delivery dates from a unified dashboard.',
  },
  {
    question: 'How do I submit a writing request?',
    answer:
      'Create a client account or sign in, open the New Request form from your dashboard, choose your writing category, specify your word count or page count and preferred delivery date, add instructions or reference files, and submit.',
  },
  {
    question: 'Can I track my request status?',
    answer:
      'Yes. Every submitted request displays its live stage in your dashboard—from Pending and Under Review through Accepted, In Progress, and Completed—along with a full activity timeline.',
  },
  {
    question: 'How will I receive updates from the admin?',
    answer:
      'Admin status changes, assigned delivery dates, and direct messages appear inside your request workspace and dashboard with unread message indicators so nothing is missed.',
  },
  {
    question: 'Can I change my preferred delivery date?',
    answer:
      'You select a preferred delivery date when submitting your request. Our admin team reviews the timeline and confirms or coordinates an assigned delivery date with you directly inside the request thread.',
  },
  {
    question: 'How can I communicate with the admin?',
    answer:
      'Each request has a built-in conversation thread where you and the admin team can exchange messages and file attachments at any stage of the workflow.',
  },
  {
    question: 'Can I submit multiple requests?',
    answer:
      'Yes. You can submit and manage multiple writing requests simultaneously from your personal dashboard, each with its own status, delivery date, files, and message thread.',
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
      className="scroll-mt-20 border-t border-slate-200/80 bg-slate-50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              FAQ
            </span>
            <h2
              id="faq-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const buttonId = `faq-button-${idx}`;

              return (
                <div
                  key={item.question}
                  className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                    isOpen ? 'border-blue-200 shadow-sm' : 'border-slate-200/90 hover:border-slate-300'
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
        </Reveal>
      </div>
    </section>
  );
}
