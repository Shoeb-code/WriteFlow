import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Feather,
  FileSearch,
  FileText,
  GraduationCap,
  Layers,
  Menu,
  MessageSquare,
  PenTool,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/constants';
import PricingPlanCards from '../components/pricing/PricingPlanCards';
import QuoteCalculator from '../components/pricing/QuoteCalculator';

function defaultDeliveryDate(days = 5) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

const CATEGORY_CARDS = [
  {
    name: 'Blog Writing',
    desc: 'Engaging SEO-friendly blog posts tailored to your brand voice and audience.',
    icon: PenTool,
  },
  {
    name: 'Article Writing',
    desc: 'Well-structured long-form editorial articles backed by credible sources.',
    icon: BookOpen,
  },
  {
    name: 'Content Writing',
    desc: 'Conversion-focused landing pages, product copy, and web content.',
    icon: FileText,
  },
  {
    name: 'Academic Writing',
    desc: 'Structured essays, literature reviews, and properly cited scholarly drafts.',
    icon: GraduationCap,
  },
  {
    name: 'Technical Writing',
    desc: 'API documentation, user manuals, whitepapers, and architecture guides.',
    icon: Code2,
  },
  {
    name: 'Research Writing',
    desc: 'In-depth analytical reports, market studies, and data-backed papers.',
    icon: FileSearch,
  },
];

const FEATURES = [
  {
    title: 'Structured Brief Submission',
    desc: 'Capture exact word counts, page counts, writing category, instructions, and preferred delivery dates in one guided form.',
    icon: ClipboardCheck,
  },
  {
    title: 'Reference File Attachments',
    desc: 'Attach up to 5 briefs, PDFs, DOCX outlines, spreadsheets, or visual references directly to your request.',
    icon: UploadCloud,
  },
  {
    title: 'Managed Deadlines & Review',
    desc: 'Editorial admins review every submission, confirm or update delivery dates, and keep timelines transparent.',
    icon: CalendarCheck,
  },
  {
    title: 'Per-Request Messaging',
    desc: 'Communicate directly inside each request thread with timestamps, attachments, and unread indicators.',
    icon: MessageSquare,
  },
  {
    title: 'Live Status Timeline',
    desc: 'Follow every stage from Pending and Under Review through Accepted, In Progress, and Completed.',
    icon: Layers,
  },
  {
    title: 'Secure Client Isolation',
    desc: 'HTTP-only cookie sessions, encrypted passwords, and strict role-based access protect every client project.',
    icon: ShieldCheck,
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Select Plan, Pages & Date',
    desc: 'Choose Standard (₹8/page), Professional (₹14/page), or Executive (₹22/page), set your page count, and pick your target date.',
  },
  {
    step: '02',
    title: 'Submit Writing Brief',
    desc: 'Add your project title, detailed instructions, and upload any reference documents or style guides.',
  },
  {
    step: '03',
    title: 'Editorial Review & Schedule',
    desc: 'Our admin team reviews your requirements, accepts the request, and locks in your assigned delivery date.',
  },
  {
    step: '04',
    title: 'Collaborate & Receive Draft',
    desc: 'Exchange clarifications inside the dedicated request chat and track progress until completion.',
  },
];

export default function Home() {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive quote state right on the homepage
  const [pricingPlan, setPricingPlan] = useState('Standard');
  const [category, setCategory] = useState('Blog Writing');
  const [pages, setPages] = useState(5);
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState(defaultDeliveryDate(5));

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/client/dashboard';

  const handleCategoryQuickPick = (catName) => {
    setCategory(catName);
    const el = document.getElementById('pricing');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleProceedWithQuote = (quote) => {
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Feather className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">WriteFlow</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#categories" className="transition-colors hover:text-blue-600">
              Categories
            </a>
            <a href="#features" className="transition-colors hover:text-blue-600">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-blue-600">
              How It Works
            </a>
            <a href="#pricing" className="transition-colors hover:text-blue-600">
              Pricing
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Go to Dashboard ({user?.name?.split(' ')[0]})
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-700">
              <a href="#categories" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Categories
              </a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Features
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1">
                How It Works
              </a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Pricing
              </a>
              <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-blue-600 px-4 py-2.5 text-center text-white"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-center text-slate-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-center text-white"
                    >
                      Create Free Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Starting at just ₹8 / page · Transparent INR Pricing
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
              Professional Writing Requests,{' '}
              <span className="text-blue-600">Delivered on Schedule.</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Submit detailed writing briefs, calculate instant per-page pricing in INR, upload
              reference files, and collaborate directly with our editorial team from submission to
              final delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Calculate Price &amp; Order
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to={isAuthenticated ? (isAdmin ? '/admin/requests' : '/client/requests/new') : '/register'}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                {isAuthenticated ? 'Submit a Request' : 'Create Client Account'}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 sm:max-w-lg">
              <div>
                <p className="text-xl font-bold text-slate-900">₹8/page</p>
                <p className="text-xs text-slate-500">Standard rate (275w)</p>
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">7 Categories</p>
                <p className="text-xs text-slate-500">Blog to Technical</p>
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">24–48h</p>
                <p className="text-xs text-slate-500">Express option</p>
              </div>
            </div>
          </div>

          {/* Interactive SaaS Workspace Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-400">
                    REQ-20261202-A84F
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-white">
                    SaaS Product Launch Whitepaper
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                  In Progress
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-800/80 p-3">
                  <p className="text-slate-400">Category</p>
                  <p className="mt-1 font-semibold text-white">Technical Writing</p>
                </div>
                <div className="rounded-xl bg-slate-800/80 p-3">
                  <p className="text-slate-400">Scope &amp; Plan</p>
                  <p className="mt-1 font-semibold text-white">10 Pages · Professional</p>
                </div>
                <div className="rounded-xl bg-slate-800/80 p-3">
                  <p className="text-slate-400">Assigned Delivery</p>
                  <p className="mt-1 font-semibold text-emerald-400">Dec 08, 2026</p>
                </div>
                <div className="rounded-xl bg-slate-800/80 p-3">
                  <p className="text-slate-400">Estimated Quote</p>
                  <p className="mt-1 font-semibold text-white">{formatINR(182)}</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 rounded-xl border border-slate-800 bg-slate-800/40 p-4">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">Editorial Team</span>
                  <span>2m ago</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  &ldquo;Outline approved! We have started drafting section 2 and will share the
                  first review copy ahead of your delivery date.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Writing Categories Section */}
      <section id="categories" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Specialized Coverage
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Writing Categories for Every Project
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Click any category to jump straight into the instant INR calculator with that specialty
              selected.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleCategoryQuickPick(cat.name)}
                  className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs transition-all hover:border-blue-300 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{cat.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{cat.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                    Calculate rate
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section id="features" className="scroll-mt-20 border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Built for Workflow Clarity
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Everything You Need in One Portal
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              No messy email threads or lost briefs. Track requirements, deadlines, files, and
              messages per request.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600 shadow-xs ring-1 ring-slate-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Simple 4-Step Process
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              How WriteFlow Works
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Pricing & Quote Calculator Section */}
      <section id="pricing" className="scroll-mt-20 border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              INR Per-Page Pricing · Starting ₹8/page
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Choose Your Plan &amp; Calculate Instant Quote
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Pick a plan, select your pages (275 words/page) and target delivery date, and proceed
              directly to submit your request.
            </p>
          </div>

          <PricingPlanCards selectedPlan={pricingPlan} onSelectPlan={setPricingPlan} />

          <QuoteCalculator
            pricingPlan={pricingPlan}
            onPlanChange={setPricingPlan}
            category={category}
            onCategoryChange={setCategory}
            pages={pages}
            onPagesChange={setPages}
            preferredDeliveryDate={preferredDeliveryDate}
            onDateChange={setPreferredDeliveryDate}
            onProceed={handleProceedWithQuote}
            proceedLabel={
              isAuthenticated
                ? 'Continue with This Quote'
                : 'Create Account & Submit Request'
            }
          />
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to submit your next writing project?
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Get started in under 2 minutes with transparent ₹8/page base pricing and dedicated
              editorial tracking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={isAuthenticated ? dashboardPath : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isAuthenticated ? 'Open Workspace' : 'Start Free Client Account'}
            </Link>
            <Link
              to="/pricing"
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              Dedicated Pricing Page
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 text-sm sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Feather className="h-4 w-4" />
            </div>
            <div>
              <span className="font-bold text-white">WriteFlow</span>
              <p className="text-xs text-slate-500">
                Writing Request Management Platform
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#categories" className="hover:text-white">
              Categories
            </a>
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-white">
              Pricing
            </a>
            <Link to="/login" className="hover:text-white">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-white">
              Register
            </Link>
          </div>

          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} WriteFlow. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
