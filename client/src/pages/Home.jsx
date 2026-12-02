import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/homepage/Navbar';
import HeroSection from '../components/homepage/HeroSection';
import AboutSection from '../components/homepage/AboutSection';
import ServicesSection from '../components/homepage/ServicesSection';
import WorkShowcase from '../components/homepage/WorkShowcase';
import HowItWorks from '../components/homepage/HowItWorks';
import DashboardPreview from '../components/homepage/DashboardPreview';
import WhyWriteFlow from '../components/homepage/WhyWriteFlow';
import FAQSection from '../components/homepage/FAQSection';
import ReviewsSection from '../components/homepage/ReviewsSection';
import FinalCTA from '../components/homepage/FinalCTA';
import Footer from '../components/homepage/Footer';

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    document.title = 'WriteFlow – Professional Writing Services and Request Management';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Explore academic, research, business, technical, and content writing services through WriteFlow.'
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
        <AboutSection />
        <ServicesSection />
        <WorkShowcase />
        <HowItWorks />
        <DashboardPreview />
        <WhyWriteFlow />
        <FAQSection />
        <ReviewsSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
