import { STUDIO_MEDIA } from '../../data/editorialCatalog';

export const OUR_WORK_FILTERS = [
  'All Work',
  'Assignments',
  'Notebook Work',
  'Lab Files',
  'Practical Files',
  'Project Work',
  'Research',
  'Reports',
  'Articles',
];

export const OUR_WORK_SPECIMENS = [
  {
    id: 'research-synthesis-spread',
    folio: 'Specimen 01',
    filterCategory: 'Research',
    displayCategory: 'Research Papers',
    workTypeValue: 'Research Work',
    treatment: 'research-spread',
    title: 'Urban Microclimate & Infrastructure Synthesis',
    shortDesc:
      'Open dual-page research spread demonstrating abstract framing, analytical charts, numbered sections, and reference hierarchy.',
    formatLabel: 'Academic Research Publication · APA VII',
    pagesLabel: '18 Pages · ~4,500 Words',
    image: STUDIO_MEDIA.academic,
    imageAlt:
      'Printed academic research paper with analytical bar charts and open notebook on daylight desk',
    highlights: ['Abstract & methodology', 'Inline figure captions', 'Citations bibliography'],
    pageOutline: [
      { section: '01 · Abstract & Thesis', detail: 'Concise problem framing and scope overview.' },
      { section: '02 · Literature Synthesis', detail: 'Comparative study grouped by thematic findings.' },
      { section: '03 · Methodology & Data', detail: 'Numbered tables, inline charts, and captions.' },
      { section: '04 · References Index', detail: 'Consistent APA-aligned bibliographic formatting.' },
    ],
  },
  {
    id: 'capstone-project-monograph',
    folio: 'Specimen 02',
    filterCategory: 'Project Work',
    displayCategory: 'Project Work',
    workTypeValue: 'Project Work',
    treatment: 'project-stack',
    title: 'Final-Year Engineering Capstone Monograph',
    shortDesc:
      'Multi-layer bound project dossier organized with title sheet, certificate index, architecture chapters, and clean appendices.',
    formatLabel: 'Linen-Bound Project Documentation',
    pagesLabel: '36 Pages · ~9,000 Words',
    image: STUDIO_MEDIA.projectWork,
    imageAlt:
      'Linen-bound capstone project monograph and neatly fanned pages beside silver laptop',
    highlights: ['Title & index frontmatter', 'Chapter-wise sequence', 'Structured appendices'],
    pageOutline: [
      { section: '01 · Cover & Declaration', detail: 'Balanced frontmatter and table of contents.' },
      { section: '02 · System Architecture', detail: 'Modular diagrams and implementation notes.' },
      { section: '03 · Testing & Validation', detail: 'Structured benchmark tables and summaries.' },
      { section: '04 · Conclusion & Future Scope', detail: 'Clear closing chapter and appendix list.' },
    ],
  },
  {
    id: 'corporate-executive-report',
    folio: 'Specimen 03',
    filterCategory: 'Reports',
    displayCategory: 'Reports',
    workTypeValue: 'Report Writing',
    treatment: 'report-cover',
    title: 'Regional Operations & Executive Brief',
    shortDesc:
      'Hardcover executive publication pairing structured quarterly metrics, summary callouts, and boardroom-ready tables.',
    formatLabel: 'Hardcover Executive Report · Tabular',
    pagesLabel: '14 Pages · ~3,500 Words',
    image: STUDIO_MEDIA.business,
    imageAlt:
      'Deep-navy hardcover corporate report open beside financial comparison pages on walnut desk',
    highlights: ['Hardcover cover typography', 'Quarterly metrics tables', 'Executive takeaways'],
    pageOutline: [
      { section: '01 · Executive Summary', detail: 'Single-page synthesis for fast review.' },
      { section: '02 · Comparative Metrics', detail: 'Tabular year-over-year performance snapshots.' },
      { section: '03 · Risk & Outlook', detail: 'Prioritized operational recommendations.' },
    ],
  },
  {
    id: 'optics-lab-documentation',
    folio: 'Specimen 04',
    filterCategory: 'Lab Files',
    displayCategory: 'Lab Files',
    workTypeValue: 'Lab File',
    treatment: 'lab-technical',
    title: 'Applied Optics & Experimental Record',
    shortDesc:
      'Structured laboratory file displaying aim headers, apparatus lists, observation tables, and plotted graph curves.',
    formatLabel: 'Technical Lab File · Graph & Data',
    pagesLabel: '24 Pages · 8 Experiments',
    image: STUDIO_MEDIA.labPractical,
    imageAlt:
      'Open laboratory practical file showing optical ray diagrams and plotted graph sheet beside ruler',
    highlights: ['Aim & apparatus blocks', 'Observation data tables', 'Graph sheet inserts'],
    pageOutline: [
      { section: '01 · Index & Safety Log', detail: 'Chronological experiment index with dates.' },
      { section: '02 · Theory & Ray Diagrams', detail: 'Clean geometric labels and derivations.' },
      { section: '03 · Readings & Graphs', detail: 'Tabular observations paired with plotted curves.' },
    ],
  },
  {
    id: 'editorial-magazine-feature',
    folio: 'Specimen 05',
    filterCategory: 'Articles',
    displayCategory: 'Articles',
    workTypeValue: 'Article Writing',
    treatment: 'magazine-spread',
    title: 'Long-Form Feature & Editorial Essay',
    shortDesc:
      'Magazine-style two-page spread balancing measured narrative rhythm, pull-out headings, and clear editorial transitions.',
    formatLabel: 'Editorial Magazine Spread · Long-Form',
    pagesLabel: '8 Pages · ~2,000 Words',
    image: STUDIO_MEDIA.article,
    imageAlt:
      'Writer reviewing an editorial feature article on laptop beside notebook and coffee cup',
    highlights: ['Editorial lead & pacing', 'Subhead rhythm', 'Key takeaway callouts'],
    pageOutline: [
      { section: '01 · Opening Lead', detail: 'Engaging contextual hook for target readers.' },
      { section: '02 · Thematic Subsections', detail: 'Scannable headings and balanced paragraphs.' },
      { section: '03 · Editorial Close', detail: 'Synthesized conclusion and further reading.' },
    ],
  },
  {
    id: 'academic-assignment-layers',
    folio: 'Specimen 06',
    filterCategory: 'Assignments',
    displayCategory: 'Assignments',
    workTypeValue: 'Assignment',
    treatment: 'assignment-layers',
    title: 'Coursework Essay & Critical Analysis',
    shortDesc:
      'Layered academic assignment folio organized around clear thesis statements, clean margins, and structured arguments.',
    formatLabel: 'Academic Assignment · Coursework Folio',
    pagesLabel: '10 Pages · ~2,500 Words',
    image: STUDIO_MEDIA.academic,
    imageAlt:
      'Layered printed academic coursework sheets with clean section numbering and brass pen',
    highlights: ['Clear rubric alignment', 'Clean margin spacing', 'Formatted reference list'],
    pageOutline: [
      { section: '01 · Prompt Breakdown', detail: 'Direct coverage of each rubric criterion.' },
      { section: '02 · Analytical Body', detail: 'Evidence-led paragraphs with clear signposting.' },
      { section: '03 · Works Cited', detail: 'Clean consistent academic references.' },
    ],
  },
  {
    id: 'ruled-notebook-compilation',
    folio: 'Specimen 07',
    filterCategory: 'Notebook Work',
    displayCategory: 'Notebook Work',
    workTypeValue: 'Notebook Work',
    treatment: 'open-notebook',
    title: 'Tab-Indexed Academic Notebook Volume',
    shortDesc:
      'Open cloth-bound notebook spread presenting consistent ruled ink cadence, highlighted terms, and chapter index tabs.',
    formatLabel: 'Handwritten Ruled Notebook · Tabbed',
    pagesLabel: '40 Pages · Syllabus Aligned',
    image: STUDIO_MEDIA.notebook,
    imageAlt:
      'Cloth-bound ruled notebook open flat with neat structured notes and brass fountain pen',
    highlights: ['Consistent ink legibility', 'Unit index tabs', 'Clean box definitions'],
    pageOutline: [
      { section: '01 · Chapter Tabs', detail: 'Quick-flip section markers across units.' },
      { section: '02 · Margin Definitions', detail: 'Neat callout boxes for core formulas.' },
      { section: '03 · Unit Summaries', detail: 'End-of-chapter quick revision checklists.' },
    ],
  },
  {
    id: 'engineering-practical-binder',
    folio: 'Specimen 08',
    filterCategory: 'Practical Files',
    displayCategory: 'Practical Files',
    workTypeValue: 'Practical File',
    treatment: 'practical-binder',
    title: 'Semester Practical Record Compilation',
    shortDesc:
      'Bound practical manual organized cleanly for viva review with standardized procedure blocks, code diagrams, and results.',
    formatLabel: 'Bound Practical Record · Architecture Spec',
    pagesLabel: '28 Pages · 10 Practicals',
    image: STUDIO_MEDIA.technical,
    imageAlt:
      'Printed technical diagrams and structured practical sheets beside silver laptop',
    highlights: ['Uniform experiment headers', 'System diagram pages', 'Viva-ready conclusions'],
    pageOutline: [
      { section: '01 · Objective & Logic', detail: 'Crisp aim statement and block diagrams.' },
      { section: '02 · Procedure & Output', detail: 'Numbered implementation steps and outputs.' },
      { section: '03 · Final Result Summary', detail: 'Clear verification notes per practical.' },
    ],
  },
];
