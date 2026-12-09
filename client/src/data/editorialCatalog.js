import heroEditorialImg from '../assets/images/hero-editorial.webp';
import academicImg from '../assets/images/academic-writing.webp';
import notebookImg from '../assets/images/notebook-work.webp';
import labPracticalImg from '../assets/images/lab-practical.webp';
import projectWorkImg from '../assets/images/project-work.webp';
import businessImg from '../assets/images/business-reports.webp';
import articleImg from '../assets/images/article-blog-writing.webp';
import technicalImg from '../assets/images/technical-docs.webp';

export const STUDIO_MEDIA = {
  hero: heroEditorialImg,
  academic: academicImg,
  notebook: notebookImg,
  labPractical: labPracticalImg,
  projectWork: projectWorkImg,
  business: businessImg,
  article: articleImg,
  technical: technicalImg,
};

export const SERVICES_CATALOG = [
  {
    id: 'assignments',
    index: '01',
    categoryTag: 'Academic',
    title: 'Assignments',
    carouselTitle: 'Assignment',
    workTypeValue: 'Assignment',
    shortLine: 'Structured coursework essays, problem briefs, and subject assignments formatted cleanly.',
    highlights: ['Clear section hierarchy', 'Subject-accurate outlines', 'Print-ready or typed layout'],
    image: academicImg,
    imageAlt:
      'Printed academic assignment pages with analytical charts next to an open notebook and brass pen',
  },
  {
    id: 'notebook-work',
    index: '02',
    categoryTag: 'Handwritten & Notes',
    title: 'Notebook Work',
    carouselTitle: 'Notebook Work',
    workTypeValue: 'Notebook Work',
    shortLine: 'Tidy, legible ruled notebook preparation with numbered chapters, margins, and index tabs.',
    highlights: ['Consistent handwriting cadence', 'Topic indexing & margins', 'Syllabus-aligned sequence'],
    image: notebookImg,
    imageAlt:
      'Open cloth-bound hardcover notebook with neat ruled notes, section headings, and fountain pen on oak desk',
  },
  {
    id: 'lab-files',
    index: '03',
    categoryTag: 'Laboratory Records',
    title: 'Lab Files',
    carouselTitle: 'Lab File',
    workTypeValue: 'Lab File',
    shortLine: 'Experiment sheets organized with aim, apparatus, observations, graphs, and results.',
    highlights: ['Experiment-by-experiment formatting', 'Graph paper & observation tables', 'Clean diagram placement'],
    image: labPracticalImg,
    imageAlt:
      'Open hardcover laboratory file with experiment diagrams, printed graph charts, and steel ruler in natural daylight',
  },
  {
    id: 'practical-files',
    index: '04',
    categoryTag: 'Practical Submission',
    title: 'Practical Files',
    carouselTitle: 'Practical File',
    workTypeValue: 'Practical File',
    shortLine: 'Complete practical manuals compiled cleanly for semester sign-offs and evaluations.',
    highlights: ['Uniform experiment headings', 'Formula & derivation clarity', 'Structured conclusion blocks'],
    image: labPracticalImg,
    imageAlt:
      'Bound practical file open beside precision drafting tools and charted experimental sheets',
  },
  {
    id: 'project-work',
    index: '05',
    categoryTag: 'Capstone & Thesis',
    title: 'Project Work',
    carouselTitle: 'Project Work',
    workTypeValue: 'Project Work',
    shortLine: 'End-to-end project documentation, chapter formatting, abstracts, and presentation briefs.',
    highlights: ['Cover page & index compilation', 'Chapter flow & synopsis', 'Supporting visual structure'],
    image: projectWorkImg,
    imageAlt:
      'Oatmeal linen-bound project monograph and fanned report sheets beside a laptop on a sunlit oak desk',
  },
  {
    id: 'research-work',
    index: '06',
    categoryTag: 'Research & Synthesis',
    title: 'Research Work',
    carouselTitle: 'Research Work',
    workTypeValue: 'Research Work',
    shortLine: 'Methodical literature synthesis, topic investigations, and properly structured citations.',
    highlights: ['Evidence-organized findings', 'Methodology & review framing', 'Consistent reference formatting'],
    image: academicImg,
    imageAlt:
      'Academic research pages displaying structured charts and methodology layout beside a notebook',
  },
  {
    id: 'reports',
    index: '07',
    categoryTag: 'Corporate & Technical',
    title: 'Reports',
    carouselTitle: 'Report Writing',
    workTypeValue: 'Report Writing',
    shortLine: 'Executive summaries, analytical reports, and clean technical briefs built for clarity.',
    highlights: ['Executive brief & tables', 'Readable data summaries', 'Consistent architectural styling'],
    image: businessImg,
    imageAlt:
      'Hardcover corporate report and financial summary charts arranged neatly on a walnut studio desk',
  },
  {
    id: 'articles',
    index: '08',
    categoryTag: 'Editorial Publishing',
    title: 'Articles',
    carouselTitle: 'Article Writing',
    workTypeValue: 'Article Writing',
    shortLine: 'Long-form essays, educational explainers, and editorial articles written with clear pacing.',
    highlights: ['Focused narrative structure', 'Audience-calibrated tone', 'Clean subheadings & transitions'],
    image: articleImg,
    imageAlt:
      'Writer composing a structured editorial draft on a laptop beside an open notebook and ceramic cup',
  },
];

export const PORTFOLIO_SAMPLES = [
  {
    id: 'academic-monograph',
    folio: 'Sample 01',
    category: 'Academic',
    title: 'Urban Microclimate & Infrastructure Synthesis',
    formatLabel: 'Academic Research Report · APA Layout',
    workTypeValue: 'Research Work',
    pagesLabel: '18 Pages · Illustrative Layout',
    image: academicImg,
    imageAlt: 'Printed research paper sample showing methodology figures beside a brass pen',
    excerpt:
      'Demonstrates abstract framing, numbered methodology subsections, figure captions, and clean reference lists.',
    highlights: ['Section IV layout', 'Inline figure captions', 'Bibliography formatting'],
  },
  {
    id: 'corporate-report',
    folio: 'Sample 02',
    category: 'Business',
    title: 'Regional Operations & Quarterly Brief',
    formatLabel: 'Executive Business Report · Tabular',
    workTypeValue: 'Report Writing',
    pagesLabel: '14 Pages · Illustrative Layout',
    image: businessImg,
    imageAlt: 'Executive corporate report cover and financial breakdown pages on wooden studio table',
    excerpt:
      'Demonstrates cover hierarchy, executive summary callouts, comparative tables, and concise quarterly metrics.',
    highlights: ['Executive cover page', 'Clean comparative tables', 'Structured takeaways'],
  },
  {
    id: 'technical-spec',
    folio: 'Sample 03',
    category: 'Technical',
    title: 'Distributed Service & API Architecture Guide',
    formatLabel: 'Technical Documentation · Structured',
    workTypeValue: 'Report Writing',
    pagesLabel: '22 Pages · Illustrative Layout',
    image: technicalImg,
    imageAlt: 'Technical documentation sheets with clean architecture diagrams next to laptop',
    excerpt:
      'Demonstrates architectural callouts, numbered integration steps, endpoint tables, and revision summaries.',
    highlights: ['Architecture block layout', 'API parameter tables', 'Step-by-step setup notes'],
  },
  {
    id: 'notebook-compilation',
    folio: 'Sample 04',
    category: 'Notebooks & Labs',
    title: 'Applied Physics Practical & Optics File',
    formatLabel: 'Lab File & Notebook Compilation',
    workTypeValue: 'Lab File',
    pagesLabel: '28 Pages · Illustrative Layout',
    image: labPracticalImg,
    imageAlt: 'Open laboratory practical notebook showing optics diagrams and plotted graph readings',
    excerpt:
      'Demonstrates structured aim/apparatus blocks, neatly labeled ray diagrams, and observation chart columns.',
    highlights: ['Aim & apparatus headers', 'Plotted graph inserts', 'Clean viva-ready sequence'],
  },
  {
    id: 'capstone-monograph',
    folio: 'Sample 05',
    category: 'Academic',
    title: 'Final-Year Engineering Project Synopsis',
    formatLabel: 'Linen-Bound Project Documentation',
    workTypeValue: 'Project Work',
    pagesLabel: '36 Pages · Illustrative Layout',
    image: projectWorkImg,
    imageAlt: 'Linen-bound project monograph and fanned report sheets beside a silver laptop',
    excerpt:
      'Demonstrates title page composition, table of contents, chapter sequencing, and appendix formatting.',
    highlights: ['Title & certificate pages', 'Chapter-wise numbering', 'Conclusion & appendices'],
  },
  {
    id: 'editorial-longform',
    folio: 'Sample 06',
    category: 'Business',
    title: 'Editorial Feature & Educational Essay',
    formatLabel: 'Long-Form Article · Editorial Style',
    workTypeValue: 'Article Writing',
    pagesLabel: '8 Pages · Illustrative Layout',
    image: articleImg,
    imageAlt: 'Laptop showing clean article draft next to notebook and coffee cup',
    excerpt:
      'Demonstrates crisp editorial subheadings, scannable paragraph pacing, and clear introductory hooks.',
    highlights: ['Editorial subheads', 'Balanced reading rhythm', 'Clean key-point blocks'],
  },
];
