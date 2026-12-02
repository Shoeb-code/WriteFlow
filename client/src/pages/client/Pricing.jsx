import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, Feather, HelpCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import PricingPlanCards from '../../components/pricing/PricingPlanCards';
import QuoteCalculator from '../../components/pricing/QuoteCalculator';

function defaultDeliveryDate(days = 5) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export default function Pricing({ standalone = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [pricingPlan, setPricingPlan] = useState('Professional');
  const [category, setCategory] = useState('Blog Writing');
  const [pages, setPages] = useState(4);
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState(defaultDeliveryDate(5));

  const handleProceed = (quote) => {
    const selectedQuote = {
      pricingPlan: quote.plan.id,
      category,
      pages: quote.pages,
      wordCount: quote.wordCount,
      preferredDeliveryDate,
    };

    sessionStorage.setItem('writeflow_pending_quote', JSON.stringify(selectedQuote));

    if (isAuthenticated && !isAdmin) {
      navigate('/client/requests/new', { state: { quote: selectedQuote } });
    } else if (isAuthenticated && isAdmin) {
      navigate('/admin/dashboard');
    } else {
      navigate('/register', {
        state: { redirectTo: '/client/requests/new', quote: selectedQuote },
      });
    }
  };

  const content = (
    <div className="space-y-10">
      {/* Intro Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Transparent Per-Page Pricing (INR) · Starting ₹8/page
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Choose a plan, page count &amp; target delivery date
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Every plan includes 100% original writing, editorial quality checks, and direct
              communication with our team. Select your tier and customize your scope below to see an
              instant estimate.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <Calculator className="h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <p className="font-semibold text-slate-900">1 Page = 275 Words</p>
              <p className="text-slate-500">Double-spaced editorial standard</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">1. Select Your Pricing Plan</h3>
            <p className="text-sm text-slate-500">
              Pick the editorial tier that matches your quality and turnaround goals.
            </p>
          </div>
        </div>

        <PricingPlanCards selectedPlan={pricingPlan} onSelectPlan={setPricingPlan} />
      </section>

      {/* Interactive Calculator */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            2. Customize Pages, Category &amp; Delivery Date
          </h3>
          <p className="text-sm text-slate-500">
            Adjust the parameters below and proceed directly to submit your writing request.
          </p>
        </div>

        <QuoteCalculator
          pricingPlan={pricingPlan}
          onPlanChange={setPricingPlan}
          category={category}
          onCategoryChange={setCategory}
          pages={pages}
          onPagesChange={setPages}
          preferredDeliveryDate={preferredDeliveryDate}
          onDateChange={setPreferredDeliveryDate}
          onProceed={handleProceed}
          proceedLabel={
            isAuthenticated
              ? 'Continue with Selected Plan'
              : 'Create Account & Submit Request'
          }
        />
      </section>

      {/* FAQ / Clarification */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <HelpCircle className="h-4 w-4 text-blue-600" />
            How are pages calculated?
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Each page equals 275 words. If you have an exact word count in mind, you can fine-tune it
            inside the request submission form.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <HelpCircle className="h-4 w-4 text-blue-600" />
            Can I change my delivery date later?
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Yes. You propose a preferred delivery date when submitting, and our editorial admin
            confirms or updates the assigned schedule with you.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <HelpCircle className="h-4 w-4 text-blue-600" />
            Are reference attachments supported?
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            You can upload up to 5 reference briefs, PDFs, Word documents, or images when submitting
            your request and inside request messages.
          </p>
        </div>
      </section>
    </div>
  );

  if (!standalone) {
    return content;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Feather className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">WriteFlow</span>
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={isAdmin ? '/admin/dashboard' : '/client/dashboard'}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{content}</main>
    </div>
  );
}
