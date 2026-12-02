import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/homepage/Navbar';
import HeroSection from '../components/homepage/HeroSection';
import TrustSection from '../components/homepage/TrustSection';
import ServicesSection from '../components/homepage/ServicesSection';
import HowItWorks from '../components/homepage/HowItWorks';
import DashboardPreview from '../components/homepage/DashboardPreview';
import WhyChooseUs from '../components/homepage/WhyChooseUs';
import CommunicationPreview from '../components/homepage/CommunicationPreview';
import FAQSection from '../components/homepage/FAQSection';
import FinalCTA from '../components/homepage/FinalCTA';
import Footer from '../components/homepage/Footer';

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    document.title = 'WriteFlow – Your Writing Request Management Platform';
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      <Navbar />
      <main>
        <HeroSection />
        <TrustSection />
        <ServicesSection />
        <HowItWorks />
        <DashboardPreview />
        <WhyChooseUs />
        <CommunicationPreview />
        <FAQSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
