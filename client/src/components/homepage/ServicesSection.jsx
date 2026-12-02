import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import academicImg from '../../assets/images/academic-writing.jpg';
import businessImg from '../../assets/images/business-reports.jpg';
import articleImg from '../../assets/images/article-blog-writing.jpg';
import technicalImg from '../../assets/images/technical-docs.jpg';
import Reveal from './Reveal';

const FEATURED_SERVICES = [
  {
    code: '01 · ACADEMIC',
    title: 'Academic Writing',
    categoryValue: 'Academic Writing',
    image: academicImg,
    imageAlt:
      'Academic research papers with charts beside a dot-grid notebook and brass pen in daylight',
    points: [
      'Essays and assignments',
      'Academic reports',
      'Structured educational documents',
      'Research-based academic content',
    ],
  },
  {
    code: '02 · BUSINESS',
    title: 'Business Writing',
    categoryValue: 'Content Writing',
    image: businessImg,
    imageAlt:
      'Corporate hardcover report and financial analysis pages with clean charts on a walnut desk',
    points: [
      'Business reports',
      'Corporate documentation',
      'Professional proposals',
      'Business communication',
    ],
  },
  {
    code: '03 · EDITORIAL',
    title: 'Article and Blog Writing',
    categoryValue: 'Article Writing',
    image: articleImg,
    imageAlt:
      'Writer typing an editorial draft on a laptop beside a notebook and coffee cup at a sunlit desk',
    points: [
      'Informative articles',
      'Blog posts',
      'Long-form content',
      'Educational content',
    ],
  },
  {
    code: '04 · TECHNICAL',
    title: 'Technical Writing',
    categoryValue: 'Technical Writing',
    image: technicalImg,
    imageAlt:
      'Printed technical documentation pages with system architecture diagrams beside a laptop',
    points: [
      'Technical documentation',
      'Product documentation',
      'Technical explanations',
      'Structured guides',
    ],
  },
];

const SPECIALIST_SERVICES = [
  {
    code: '05 · RESEARCH',
    title: 'Research Writing',
    categoryValue: 'Research Writing',
    summary:
      'Methodical synthesis of literature, structured summaries, and evidence-backed documentation.',
    points: [
      'Research reports',
      'Literature reviews',
      'Research summaries',
      'Structured research documentation',
    ],
  },
  {
    code: '06 · GENERAL CONTENT',
    title: 'General Content Writing',
    categoryValue: 'Content Writing',
    summary:
      'Clear, purposeful written material tailored to your publication, website, or audience.',
    points: [
      'Website content',
      'Descriptive content',
      'Informational content',
      'Professional written material',
    ],
  },
];

export default function ServicesSection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleExploreService = (categoryValue) => {
    const prefill = { category: categoryValue };
    sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(prefill));

    if (isAuthenticated && !isAdmin) {
      navigate('/client/requests/new', { state: { quote: prefill } });
    } else if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', {
        state: { redirectTo: '/client/requests/new', quote: prefill },
      });
    }
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-20 border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          {/* Editorial Section Header */}
          <div className="grid grid-cols-1 gap-6 border-b border-[#DFD7CA] pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
                What Kind of Work We Do
              </p>
              <h2
                id="services-heading"
                className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                Writing for Different Needs. Built Around Your Requirements.
              </h2>
            </div>
            <p className="text-base leading-relaxed text-slate-600 lg:col-span-5">
              Different projects require different approaches. Explore the types of writing work you
              can request through WriteFlow.
            </p>
          </div>

          {/* Photographic 2x2 Editorial Grid */}
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {FEATURED_SERVICES.map((service) => (
              <article
                key={service.title}
                className="group flex flex-col overflow-hidden rounded-md border border-[#DFD7CA] bg-white transition-all duration-200 hover:border-slate-400 hover:shadow-md"
              >
                <div className="overflow-hidden bg-[#EFEAE1]">
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                  <div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#8C7A63]">
                      {service.code}
                    </span>
                    <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-900">
                      {service.title}
                    </h3>
                    <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-[#F0ECE4] pt-4 text-sm text-slate-600 sm:grid-cols-2">
                      {service.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1E3A5F]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <button
                      type="button"
                      onClick={() => handleExploreService(service.categoryValue)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] transition-colors hover:text-slate-900"
                    >
                      Explore Services
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Typographic Two-Column Companion Row for Research & General Content */}
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            {SPECIALIST_SERVICES.map((service) => (
              <article
                key={service.title}
                className="group flex flex-col justify-between rounded-md border border-[#DFD7CA] bg-[#F3EFE8]/70 p-6 transition-all duration-200 hover:border-slate-400 hover:bg-white sm:p-8"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#8C7A63]">
                    {service.code}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.summary}</p>
                  <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E6DFD3] pt-4 text-sm text-slate-700 sm:grid-cols-2">
                    {service.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1E3A5F]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => handleExploreService(service.categoryValue)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] transition-colors hover:text-slate-900"
                  >
                    Explore Services
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
