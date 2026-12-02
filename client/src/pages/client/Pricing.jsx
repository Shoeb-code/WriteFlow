import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Eye } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { pricingService } from '../../services/pricingService';
import {
  calculateQuote,
  normalizePricingPlans,
  normalizeTimelineRows,
  PRICING_PLANS,
} from '../../utils/constants';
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
import Loader from '../../components/common/Loader';

export default function Pricing({ standalone = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, isAdmin } = useAuth();
  const calculatorSectionRef = useRef(null);

  const previewDraft = searchParams.get('preview') === 'draft';

  const [loading, setLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');
  const [plans, setPlans] = useState(PRICING_PLANS);
  const [content, setContent] = useState({
    hero: null,
    deliveryTimeline: null,
    pricingInformation: null,
    faqs: null,
  });
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  const [selectedPlanId, setSelectedPlanId] = useState('Standard');
  const [pages, setPages] = useState(10);

  useEffect(() => {
    document.title = 'Pricing – WriteFlow Editorial Writing Services';
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPreviewError('');

    pricingService
      .getPublicPricing({ previewDraft })
      .then((res) => {
        if (!active) return;
        const normalizedPlans = normalizePricingPlans(res?.plans || []);
        setPlans(normalizedPlans);
        setContent(res?.content || {});
        setIsDraftPreview(Boolean(res?.isDraftPreview));

        if (normalizedPlans.length > 0) {
          const stillExists = normalizedPlans.some((p) => p.id === selectedPlanId);
          if (!stillExists) {
            const preferred = normalizedPlans.find((p) => p.recommended) || normalizedPlans[0];
            setSelectedPlanId(preferred.id);
          }
        }
      })
      .catch((error) => {
        if (!active) return;
        if (previewDraft) {
          setPreviewError(
            error.message || 'Sign in as an administrator to preview unpublished draft pricing.'
          );
          // Fallback cleanly to live published pricing
          pricingService
            .getPublicPricing({ previewDraft: false })
            .then((pubRes) => {
              if (!active) return;
              setPlans(normalizePricingPlans(pubRes?.plans || []));
              setContent(pubRes?.content || {});
              setIsDraftPreview(false);
            })
            .catch(() => {});
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewDraft]);

  const timelineRows = useMemo(
    () => normalizeTimelineRows(content?.deliveryTimeline),
    [content?.deliveryTimeline]
  );

  const persistPendingQuoteAndNavigate = (quoteInput = null) => {
    const activeQuote =
      quoteInput ||
      calculateQuote({
        pricingPlan: selectedPlanId,
        pages,
        plans,
        timeline: content?.deliveryTimeline,
      });

    const payload = {
      pricingPlan: activeQuote.plan.id,
      pages: activeQuote.pages,
      wordCount: activeQuote.wordCount,
      estimatedPrice: activeQuote.total,
      preferredDeliveryDate: activeQuote.deliveryEstimate?.estimatedDateIso || '',
    };

    try {
      sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(payload));
    } catch {
      // Ignore storage failures
    }

    if (isAuthenticated && !isAdmin) {
      navigate('/client/requests/new', { state: { quote: payload } });
      return;
    }

    if (isAdmin) {
      navigate('/admin/requests');
      return;
    }

    navigate('/register', { state: { quote: payload } });
  };

  const handleSelectPlanFromCard = (plan) => {
    setSelectedPlanId(plan.id);
    const quote = calculateQuote({
      pricingPlan: plan.id,
      pages,
      plans,
      timeline: content?.deliveryTimeline,
    });
    if (standalone) {
      calculatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      persistPendingQuoteAndNavigate(quote);
    }
  };

  const pageContent = (
    <div className="space-y-16 sm:space-y-20">
      <PricingHero plans={plans} hero={content?.hero} />

      <PricingPlanCards
        plans={plans}
        selectedPlanId={selectedPlanId}
        onSelectPlan={handleSelectPlanFromCard}
      />

      <div ref={calculatorSectionRef} className="scroll-mt-24">
        <QuoteCalculator
          plans={plans}
          timeline={content?.deliveryTimeline}
          pricingInformation={content?.pricingInformation}
          selectedPlanId={selectedPlanId}
          onSelectPlan={setSelectedPlanId}
          pages={pages}
          onChangePages={setPages}
          onProceed={persistPendingQuoteAndNavigate}
        />
      </div>

      <DeliveryTimelineSection timeline={timelineRows} />

      <PlanComparisonTable plans={plans} />

      <HowPricingWorks plans={plans} pricingInformation={content?.pricingInformation} />

      <AdditionalInfoSection pricingInformation={content?.pricingInformation} />

      <PricingFAQ faqs={content?.faqs} />

      <PricingCTA onStartRequest={() => persistPendingQuoteAndNavigate()} />
    </div>
  );

  if (!standalone) {
    return loading ? <Loader label="Loading latest pricing..." /> : pageContent;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 selection:bg-slate-900 selection:text-white">
      <Navbar />

      {isDraftPreview && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Eye className="h-4 w-4 text-amber-700" />
              Draft Preview Mode — Showing unpublished CMS changes visible only to administrators.
            </span>
            <Link
              to="/admin/pricing"
              className="rounded border border-amber-400 bg-white px-3 py-1 font-semibold text-amber-900 hover:bg-amber-100"
            >
              Return to Pricing CMS
            </Link>
          </div>
        </div>
      )}

      {previewError && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-3 text-rose-900">
          <div className="mx-auto flex max-w-6xl items-center gap-2 text-xs font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{previewError}</span>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {loading ? <Loader label="Loading pricing plans & calculator..." /> : pageContent}
      </main>
      <Footer />
    </div>
  );
}
