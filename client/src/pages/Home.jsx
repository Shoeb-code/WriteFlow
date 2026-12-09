import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/homepage/Navbar';
import HeroSection from '../components/homepage/HeroSection';
import ServicesSection from '../components/homepage/ServicesSection';
import WorkShowcase from '../components/homepage/WorkShowcase';
import HowItWorks from '../components/homepage/HowItWorks';
import WhyWriteFlow from '../components/homepage/WhyWriteFlow';
import ReviewsSection from '../components/homepage/ReviewsSection';
import FinalCTA from '../components/homepage/FinalCTA';
import Footer from '../components/homepage/Footer';

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    document.title = 'WriteFlow – Editorial Writing & Request Studio';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Image-first writing studio for assignments, notebooks, lab files, research work, reports, and articles.'
      );
    }

    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />
      <main>
        <HeroSection />
        <ServicesSection />
        <WorkShowcase />
        <HowItWorks />
        <WhyWriteFlow />
        <ReviewsSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
