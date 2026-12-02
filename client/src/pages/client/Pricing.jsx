import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { calculateQuote } from '../../utils/constants';
import Navbar from '../../components/homepage/Navbar';
import Footer from '../../components/homepage/Footer';
import PricingHero from '../../components/pricing/PricingHero';
import PricingPlanCards from '../../components/pricing/PricingPlanCards';
import QuoteCalculator from '../../components/pricing/QuoteCalculator';
import DeliveryTimelineSection from '../../components/pricing/DeliveryTimelineSection';
import PlanComparisonTable from '../../components/pricing/PlanComparisonTable';
import HowPricingWorks from '../../components/pricing/HowPricingWorks';
import AdditionalInfoSection from '../../components/pricing/AdditionalInfoSection';
import PricingFAQ from '../../components/pricing/PricingFAQ';
import PricingCTA from '../../components/pricing/PricingCTA';

export default function Pricing({ standalone = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [pricingPlan, setPricingPlan] = useState('Standard');
  const [pages, setPages] = useState(10);

  useEffect(() => {
    if (standalone) {
      document.title = 'Pricing – WriteFlow Writing Request Management Platform';
      window.scrollTo({ top: 0 });
    }
  }, [standalone]);

  const handleProceedWithQuote = (quoteInput) => {
    const activeQuote = quoteInput || calculateQuote({ pricingPlan, pages });

    const selectedQuote = {
      pricingPlan: activeQuote.plan.id,
      pages: activeQuote.pages,
      wordCount: activeQuote.wordCount,
      preferredDeliveryDate: activeQuote.deliveryEstimate?.estimatedDateIso || '',
    };

    sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(selectedQuote));

    if (isAuthenticated && !isAdmin) {
      navigate('/client/requests/new', { state: { quote: selectedQuote } });
    } else if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', {
        state: { redirectTo: '/client/requests/new', quote: selectedQuote },
      });
    }
  };

  const handleSelectPlanFromCard = (planId) => {
    setPricingPlan(planId);
    const el = document.getElementById('pricing-calculator');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sections = (
    <div className="space-y-16 sm:space-y-20">
      {/* Pricing Plans */}
      <section aria-labelledby="plans-heading" className="space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
            Pricing Plans
          </span>
          <h2
            id="plans-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Choose the Plan That Fits Your Project
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Three straightforward per-page tiers designed for academic, editorial, technical, and
            business writing needs.
          </p>
        </div>

        <PricingPlanCards
          selectedPlan={pricingPlan}
          onSelectPlan={setPricingPlan}
          onPlanCta={handleSelectPlanFromCard}
        />
      </section>

      {/* Interactive Price Calculator */}
      <section
        id="pricing-calculator"
        aria-labelledby="calculator-heading"
        className="scroll-mt-24 space-y-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Price Calculator
          </span>
          <h2
            id="calculator-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Estimate Your Project Cost &amp; Timeline
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Adjust the plan and page count below to see your estimated total in INR immediately.
          </p>
        </div>

        <QuoteCalculator
          pricingPlan={pricingPlan}
          onPlanChange={setPricingPlan}
          pages={pages}
          onPagesChange={setPages}
          onProceed={handleProceedWithQuote}
          proceedLabel={
            isAuthenticated
              ? isAdmin
                ? 'Go to Admin Requests'
                : 'Continue with This Estimate'
              : 'Get Started with This Estimate'
          }
        />
      </section>

      {/* Delivery Timeline */}
      <DeliveryTimelineSection />

      {/* Plan Comparison */}
      <PlanComparisonTable />

      {/* How Pricing Works */}
      <HowPricingWorks />

      {/* Things You Should Know Before Ordering */}
      <AdditionalInfoSection />

      {/* FAQ */}
      <PricingFAQ />

      {/* Final CTA */}
      <PricingCTA onStartRequest={() => handleProceedWithQuote()} />
    </div>
  );

  if (!standalone) {
    return (
      <div className="space-y-12">
        <PricingHero standalone={false} />
        {sections}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <Navbar />
      <main>
        <PricingHero standalone />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{sections}</div>
      </main>
      <Footer />
    </div>
  );
}
