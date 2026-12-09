import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';
import { EDITORIAL_EASE, Hero3DStage } from '../motion/SpatialPrimitives';

export default function HeroSection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const handleStartProject = () => {
    if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register');
    }
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-[#E6DFD3] bg-[#FAF8F5]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-24">
        {/* Left Editorial Typography */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="space-y-7 lg:col-span-5"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7A6A56]">
            WriteFlow · Editorial Studio
          </p>

          <h1
            id="hero-heading"
            className="font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.75rem] lg:leading-[1.04]"
          >
            Words That Make an{' '}
            <span className="italic text-[#1E3A5F]">Impact.</span>
          </h1>

          <p className="max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
            Academic papers, notebooks, technical briefs, and reports—structured visually and
            delivered with personal coordination.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleStartProject}
              className="inline-flex items-center gap-2 rounded-sm bg-slate-900 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 focus:ring-offset-[#FAF8F5]"
            >
              Start Your Project
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              to="/our-work"
              className="inline-flex items-center gap-2 rounded-sm border border-[#CFC5B4] bg-white px-6 py-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-[#FAF8F5]"
            >
              Explore Our Work
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E6DFD3] pt-6 text-xs text-slate-500">
            <span>No client signup required</span>
            <span aria-hidden="true">·</span>
            <span>Per-page clarity</span>
            <span aria-hidden="true">·</span>
            <span>Direct brief review</span>
          </div>
        </motion.div>

        {/* Right 3D Art-Directed Writing Stage */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.1, ease: EDITORIAL_EASE }}
          className="lg:col-span-7"
        >
          <Hero3DStage
            heroImage={STUDIO_MEDIA.hero}
            heroAlt="Writer drafting a structured document on a laptop beside an open cloth-bound notebook and printed editorial pages in sunlit workspace"
          />
        </motion.div>
      </div>
    </section>
  );
}
