import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/homepage/Navbar';
import Footer from '../components/homepage/Footer';
import AboutHero3D from '../components/about/AboutHero3D';
import AboutStorySection from '../components/about/AboutStorySection';
import AboutPhilosophySection from '../components/about/AboutPhilosophySection';
import AboutApproachSection from '../components/about/AboutApproachSection';
import AboutWorkAreasSection from '../components/about/AboutWorkAreasSection';
import AboutCraftSection from '../components/about/AboutCraftSection';
import AboutValuesSection from '../components/about/AboutValuesSection';
import AboutFinalCTA from '../components/about/AboutFinalCTA';
import { SpatialReveal } from '../components/motion/SpatialPrimitives';

export default function About() {
  const { isAuthenticated, isAdmin } = useAuth();
  const startPath = isAuthenticated && isAdmin ? '/admin/requests' : '/register';

  useEffect(() => {
    document.title = 'About – WriteFlow Editorial Writing Studio';
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />

      <main>
        {/* 1. Hero Section — Image-First 3D Editorial Studio */}
        <section
          aria-labelledby="about-hero-heading"
          className="border-b border-[#E6DFD3] bg-[#FAF8F5] py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="lg:col-span-5">
              <SpatialReveal className="space-y-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A56]">
                  ABOUT WRITEFLOW
                </p>

                <h1
                  id="about-hero-heading"
                  className="font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.3rem] lg:leading-[1.06]"
                >
                  More Than Words. A{' '}
                  <span className="italic text-[#1E3A5F]">Thoughtful</span> Approach.
                </h1>

                <p className="max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
                  Every project deserves clarity, care, and a considered approach. That&apos;s what
                  guides everything we create at WriteFlow.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    to={startPath}
                    className="inline-flex items-center gap-2 rounded-sm bg-slate-900 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
                  >
                    {isAuthenticated && isAdmin ? 'Manage Requests' : 'Start Your Project'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href="#our-philosophy"
                    className="inline-flex items-center gap-2 rounded-sm border border-[#CFC5B4] bg-white px-5 py-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-900 hover:bg-[#F3EFE8]"
                  >
                    Our Philosophy
                    <ArrowDown className="h-4 w-4 text-[#1E3A5F]" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E6DFD3] pt-5 text-xs text-slate-500">
                  <span>Thoughtful briefs</span>
                  <span aria-hidden="true">·</span>
                  <span>Individual review</span>
                  <span aria-hidden="true">·</span>
                  <span>Honest coordination</span>
                </div>
              </SpatialReveal>
            </div>

            <div className="lg:col-span-7">
              <SpatialReveal delay={80}>
                <AboutHero3D />
              </SpatialReveal>
            </div>
          </div>
        </section>

        {/* 2. Our Story */}
        <AboutStorySection />

        {/* 3. Our Philosophy */}
        <AboutPhilosophySection />

        {/* 4. Our Approach — Brief-to-Publication 3D Transformation */}
        <AboutApproachSection />

        {/* 5. What We Work On */}
        <AboutWorkAreasSection />

        {/* 6. Quality and Craftsmanship */}
        <AboutCraftSection />

        {/* 7. Our Values */}
        <AboutValuesSection />

        {/* 8. Final CTA */}
        <AboutFinalCTA />
      </main>

      <Footer />
    </div>
  );
}
