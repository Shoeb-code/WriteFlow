import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import heroEditorialImg from '../../assets/images/hero-editorial.jpg';

export default function HeroSection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleStartProject = () => {
    if (isAuthenticated && !isAdmin) {
      navigate('/client/requests/new');
    } else if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', {
        state: { redirectTo: '/client/requests/new' },
      });
    }
  };

  const handleExploreWork = () => {
    const target = document.getElementById('our-work');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="border-b border-[#E6DFD3] bg-[#FAF8F5]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-24">
        {/* Left Editorial Column */}
        <div className="animate-wf-fade-up space-y-7 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            YOUR IDEAS. OUR WORDS.
          </p>

          <h1
            id="hero-heading"
            className="font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
          >
            Thoughtful Writing.
            <br />
            <span className="italic text-[#1E3A5F]">Meaningful Impact.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            From academic documents and research reports to professional articles and business
            content, WriteFlow helps turn your requirements into well-structured written work.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleStartProject}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 focus:ring-offset-[#FAF8F5]"
            >
              Start Your Project
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleExploreWork}
              className="inline-flex items-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-6 py-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-[#FAF8F5]"
            >
              Explore Our Work
            </button>
          </div>

          <p className="border-t border-[#E6DFD3] pt-5 text-xs font-medium tracking-wide text-slate-500 sm:text-sm">
            Clear communication. Organized requests. Reliable delivery coordination.
          </p>
        </div>

        {/* Right Editorial Photographic Composition */}
        <div className="animate-wf-fade-up lg:col-span-6" style={{ animationDelay: '90ms' }}>
          <figure className="relative">
            <div className="overflow-hidden rounded-md border border-[#DFD7CA] bg-[#EFEAE1] shadow-lg shadow-slate-900/5">
              <img
                src={heroEditorialImg}
                alt="Writer working at a sunlit studio desk with a laptop displaying a formatted document, open cloth-bound notebook, and printed report pages"
                className="aspect-[4/3] w-full object-cover"
                loading="eager"
              />
            </div>

            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                WriteFlow Editorial Studio &amp; Request Workspace
              </span>
              <span>Academic · Research · Business · Technical</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
