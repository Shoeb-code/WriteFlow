import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { calculateQuote, estimateDeliveryTimeline } from '../../utils/constants';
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
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState(
    () => estimateDeliveryTimeline(10).estimatedDateIso || ''
  );

  useEffect(() => {
    if (standalone) {
      document.title = 'WriteFlow Pricing – Simple Per-Page Writing Plans';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          'Explore transparent per-page writing plans starting at ₹8 per page.'
        );
      }
      window.scrollTo({ top: 0 });
    }
  }, [standalone]);

  const handleProceedWithQuote = (quoteInput) => {
    const activeQuote = quoteInput || calculateQuote({ pricingPlan, pages });

    const selectedQuote = {
      pricingPlan: activeQuote.plan.id,
      pricePerPage: activeQuote.plan.pricePerPage,
      pages: activeQuote.pages,
      wordCount: activeQuote.wordCount,
      preferredDeliveryDate:
        preferredDeliveryDate || activeQuote.deliveryEstimate?.estimatedDateIso || '',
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

  const handleChoosePlanFromCard = (plan) => {
    setPricingPlan(plan.id);
    const quote = calculateQuote({ pricingPlan: plan.id, pages });
    handleProceedWithQuote(quote);
  };

  const sections = (
    <div className="space-y-16 sm:space-y-20">
      {/* Pricing Plans */}
      <section aria-labelledby="plans-heading" className="space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            Pricing Plans
          </p>
          <h2
            id="plans-heading"
            className="mt-3 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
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
          onPlanCta={handleChoosePlanFromCard}
        />
      </section>

      {/* Interactive Price Calculator */}
      <section
        id="pricing-calculator"
        aria-labelledby="calculator-heading"
        className="scroll-mt-24 space-y-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            Price Calculator
          </p>
          <h2
            id="calculator-heading"
            className="mt-3 font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
          >
            Estimate Your Project Cost &amp; Timeline
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Select a plan and enter your page count to see your estimated total in INR immediately.
          </p>
        </div>

        <QuoteCalculator
          pricingPlan={pricingPlan}
          onPlanChange={setPricingPlan}
          pages={pages}
          onPagesChange={(nextPages) => {
            setPages(nextPages);
            const nextEst = estimateDeliveryTimeline(nextPages).estimatedDateIso;
            if (nextEst) setPreferredDeliveryDate(nextEst);
          }}
          preferredDeliveryDate={preferredDeliveryDate}
          onDateChange={setPreferredDeliveryDate}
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
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />
      <main>
        <PricingHero standalone />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{sections}</div>
      </main>
      <Footer />
    </div>
  );
}
