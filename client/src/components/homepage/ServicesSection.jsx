import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Code2,
  FileSearch,
  GraduationCap,
  PenTool,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Reveal from './Reveal';

const SERVICES = [
  {
    title: 'Academic Writing',
    categoryValue: 'Academic Writing',
    description: 'Academic assignments, essays, and structured documents.',
    icon: GraduationCap,
  },
  {
    title: 'Article Writing',
    categoryValue: 'Article Writing',
    description: 'Informative, engaging, and well-structured articles.',
    icon: BookOpen,
  },
  {
    title: 'Blog Writing',
    categoryValue: 'Blog Writing',
    description: 'Interesting blog content for different audiences.',
    icon: PenTool,
  },
  {
    title: 'Technical Writing',
    categoryValue: 'Technical Writing',
    description: 'Technical documentation and detailed explanations.',
    icon: Code2,
  },
  {
    title: 'Research Writing',
    categoryValue: 'Research Writing',
    description: 'Research-based and structured writing assistance.',
    icon: FileSearch,
  },
  {
    title: 'Business Content',
    categoryValue: 'Content Writing',
    description: 'Professional business documents and content.',
    icon: Briefcase,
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
    <section id="services" aria-labelledby="services-heading" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              Services
            </span>
            <h2
              id="services-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Writing Support for Every Need
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Whatever your writing requirements, submit your request and let our team understand
              your needs.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.title}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/5"
                >
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50/80 text-blue-600 transition-colors duration-200 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-slate-900">{service.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-2">
                    <button
                      type="button"
                      onClick={() => handleExploreService(service.categoryValue)}
                      aria-label={`Explore ${service.title} service`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 focus:outline-none focus:underline"
                    >
                      Explore Service
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
