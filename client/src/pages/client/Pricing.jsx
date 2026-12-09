import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Eye, RefreshCw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { pricingService } from '../../services/pricingService';
import {
  calculateQuote,
  normalizePricingPlans,
  normalizeTimelineRows,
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
  const { isAdmin } = useAuth();
  const calculatorSectionRef = useRef(null);

  const previewDraft = searchParams.get('preview') === 'draft';

  const [loading, setLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');
  const [fetchError, setFetchError] = useState('');
  const [plans, setPlans] = useState([]);
  const [content, setContent] = useState({
    hero: null,
    deliveryTimeline: null,
    pricingInformation: null,
    faqs: null,
  });
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [pages, setPages] = useState(10);

  useEffect(() => {
    document.title = 'Pricing – WriteFlow Editorial Writing Services';
    window.scrollTo({ top: 0 });
  }, []);

  const loadPricing = useCallback(async () => {
    setLoading(true);
    setPreviewError('');
    setFetchError('');

    const applyPayload = (res) => {
      const rawPlans = Array.isArray(res?.plans) ? res.plans : [];
      const normalizedPlans = rawPlans.length > 0 ? normalizePricingPlans(rawPlans) : [];
      setPlans(normalizedPlans);
      setContent(res?.content || {});
      setIsDraftPreview(Boolean(res?.isDraftPreview));

      if (normalizedPlans.length > 0) {
        setSelectedPlanId((current) => {
          if (current && normalizedPlans.some((p) => p.id === current)) {
            return current;
          }
          const preferred = normalizedPlans.find((p) => p.recommended) || normalizedPlans[0];
          return preferred.id;
        });
      }
    };

    try {
      const res = await pricingService.getPublicPricing({ previewDraft });
      applyPayload(res);
    } catch (error) {
      if (previewDraft) {
        setPreviewError(
          error.message || 'Sign in as an administrator to preview unpublished draft pricing.'
        );
        try {
          const pubRes = await pricingService.getPublicPricing({ previewDraft: false });
          applyPayload(pubRes);
        } catch (pubError) {
          setPlans([]);
          setFetchError(
            pubError.message || 'Unable to load pricing tiers right now. Please try again.'
          );
        }
      } else {
        setPlans([]);
        setFetchError(error.message || 'Unable to load pricing tiers right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [previewDraft]);

  useEffect(() => {
    loadPricing();
  }, [loadPricing]);

  const timelineRows = useMemo(
    () => normalizeTimelineRows(content?.deliveryTimeline),
    [content?.deliveryTimeline]
  );

  const persistPendingQuoteAndNavigate = (quoteInput = null) => {
    if (isAdmin) {
      navigate('/admin/requests');
      return;
    }

    if (plans.length > 0) {
      const activeQuote =
        quoteInput ||
        calculateQuote({
          pricingPlan: selectedPlanId || plans[0].id,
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

      navigate('/register', { state: { quote: payload } });
      return;
    }

    navigate('/register');
  };

  const handleSelectPlanFromCard = (plan) => {
    setSelectedPlanId(plan.id);
    if (standalone) {
      calculatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const quote = calculateQuote({
        pricingPlan: plan.id,
        pages,
        plans,
        timeline: content?.deliveryTimeline,
      });
      persistPendingQuoteAndNavigate(quote);
    }
  };

  const pricingBody = fetchError ? (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <div className="rounded-sm border border-[#DFD7CA] bg-white p-8 shadow-xs">
        <AlertCircle className="mx-auto h-8 w-8 text-amber-700" />
        <h2 className="mt-4 font-serif text-2xl font-semibold text-slate-900">
          Pricing Temporarily Unavailable
        </h2>
        <p className="mt-2 text-sm text-slate-600">{fetchError}</p>
        <button
          type="button"
          onClick={loadPricing}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-sm bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Loading Pricing
        </button>
      </div>
    </section>
  ) : (
    <div>
      <PricingHero
        plans={plans}
        hero={content?.hero}
        onStartProject={() => persistPendingQuoteAndNavigate()}
      />

      <div className="bg-white">
        <PricingPlanCards
          plans={plans}
          selectedPlanId={selectedPlanId}
          onSelectPlan={handleSelectPlanFromCard}
        />
      </div>

      <div ref={calculatorSectionRef} className="scroll-mt-16">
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

      <PlanComparisonTable plans={plans} />

      <DeliveryTimelineSection timeline={timelineRows} />

      <HowPricingWorks plans={plans} pricingInformation={content?.pricingInformation} />

      <AdditionalInfoSection pricingInformation={content?.pricingInformation} />

      <PricingFAQ faqs={content?.faqs} />

      <PricingCTA onStartRequest={() => persistPendingQuoteAndNavigate()} />
    </div>
  );

  if (!standalone) {
    return loading ? (
      <div className="py-20">
        <Loader label="Loading latest pricing..." />
      </div>
    ) : (
      pricingBody
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
      <Navbar />

      {isDraftPreview && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Eye className="h-4 w-4 text-amber-700" />
              Draft Preview Mode — Showing unpublished CMS changes visible only to administrators.
            </span>
            <Link
              to="/admin/pricing"
              className="rounded-sm border border-amber-400 bg-white px-3 py-1 font-semibold text-amber-900 hover:bg-amber-100"
            >
              Return to Pricing CMS
            </Link>
          </div>
        </div>
      )}

      {previewError && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-3 text-rose-900">
          <div className="mx-auto flex max-w-7xl items-center gap-2 text-xs font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{previewError}</span>
          </div>
        </div>
      )}

      <main>
        {loading ? (
          <div className="py-24">
            <Loader label="Loading pricing plans & calculator..." />
          </div>
        ) : (
          pricingBody
        )}
      </main>
      <Footer />
    </div>
  );
}
