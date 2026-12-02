/**
 * Illustrative sample reviews kept separate from production MongoDB records.
 * Never includes phone numbers or fake verified-customer claims.
 */
export const DEMO_REVIEWS = [
  {
    _id: 'demo-review-1',
    clientName: 'Rahul Sharma',
    workCategory: 'Assignment',
    rating: 5,
    title: 'Clear structure and smooth phone coordination',
    comment:
      'Submitted my semester assignment requirements without having to set up an account. The team called quickly to clarify the formatting rubric and delivered a well-organized draft on schedule.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-26T10:30:00.000Z',
  },
  {
    _id: 'demo-review-2',
    clientName: 'Priya Verma',
    workCategory: 'Research Work',
    rating: 4,
    title: 'Helpful literature summary with proper citations',
    comment:
      'Good synthesis of the research references I uploaded. I appreciated receiving clear timeline updates before final confirmation.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-24T14:15:00.000Z',
  },
  {
    _id: 'demo-review-3',
    clientName: 'Aman Khan',
    workCategory: 'Notebook Work',
    rating: 5,
    title: 'Neat formatting and straightforward process',
    comment:
      'Shared photos of my syllabus and got a clear estimate right away. Everything from page count to the completion date was handled cleanly.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-21T09:45:00.000Z',
  },
  {
    _id: 'demo-review-4',
    clientName: 'Neha Singh',
    workCategory: 'Lab File',
    rating: 5,
    title: 'Every experiment section properly organized',
    comment:
      'Uploaded my lab manual PDF for 10 experiments and got a well-structured lab file with clear aim, apparatus, and observation tables.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-18T16:20:00.000Z',
  },
  {
    _id: 'demo-review-5',
    clientName: 'Arjun Mehta',
    workCategory: 'Article Writing',
    rating: 4,
    title: 'Readable editorial tone tailored to our brief',
    comment:
      'The article followed our outline closely and needed minimal adjustments. Direct WhatsApp follow-up made clarifying small edits very easy.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-15T11:10:00.000Z',
  },
  {
    _id: 'demo-review-6',
    clientName: 'Sneha Gupta',
    workCategory: 'Project Work',
    rating: 5,
    title: 'Well-documented project report structure',
    comment:
      'Needed help organizing my final-year project documentation. Sections, diagrams, and appendix references were cleanly laid out.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-12T13:00:00.000Z',
  },
  {
    _id: 'demo-review-7',
    clientName: 'Rohan Das',
    workCategory: 'Assignment',
    rating: 4,
    title: 'Reliable communication around deadlines',
    comment:
      'Simple submission process and transparent confirmation call. Expected completion date was communicated clearly from day one.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-09T17:40:00.000Z',
  },
  {
    _id: 'demo-review-8',
    clientName: 'Ananya Roy',
    workCategory: 'Research Work',
    rating: 5,
    title: 'Thoughtful breakdown of complex source material',
    comment:
      'Uploaded three reference papers and received a crisp, cohesive summary ready for review ahead of my preferred completion date.',
    status: 'Approved',
    isDemo: true,
    createdAt: '2026-11-05T08:50:00.000Z',
  },
];
