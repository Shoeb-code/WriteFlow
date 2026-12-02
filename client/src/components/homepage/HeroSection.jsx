import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import StatusBadge from '../common/StatusBadge';

const TRUST_INDICATORS = [
  'Simple Request Submission',
  'Transparent Communication',
  'Trackable Delivery Dates',
];

const HERO_TIMELINE = [
  { label: 'Submitted', state: 'done' },
  { label: 'Under Review', state: 'done' },
  { label: 'Accepted', state: 'done' },
  { label: 'In Progress', state: 'current' },
  { label: 'Completed', state: 'upcoming' },
];

export default function HeroSection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleStartRequest = () => {
    if (isAuthenticated && !isAdmin) {
      navigate('/client/requests/new');
    } else if (isAuthenticated && isAdmin) {
      navigate('/admin/requests');
    } else {
      navigate('/register', {
        state: { redirectTo: '/client/requests/new' },
      });
    }
  };

  const handleExploreServices = () => {
    const el = document.getElementById('services');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-slate-200/80 bg-white"
    >
      {/* Subtle architectural background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(ellipse_75%_60%_at_70%_-10%,rgba(37,99,235,0.08),transparent),radial-gradient(ellipse_50%_40%_at_15%_15%,rgba(79,70,229,0.05),transparent)]"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
        {/* Left Column: Copy, CTAs, Trust Indicators */}
        <div className="animate-wf-fade-up space-y-7 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Online Writing Request Management Platform
          </div>

          <h1
            id="hero-heading"
            className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]"
          >
            Your Ideas Deserve{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Better Words.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            From academic writing to professional content, WriteFlow connects you with a
            streamlined writing service experience. Share your requirements, communicate with our
            team, and track your request from submission to delivery.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={handleStartRequest}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/25 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Start Your Request
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleExploreServices}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2"
            >
              Explore Services
            </button>
          </div>

          <ul
            aria-label="Key platform highlights"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-slate-100 pt-6"
          >
            {TRUST_INDICATORS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Product Dashboard Preview Mockup */}
        <div className="animate-wf-fade-up lg:col-span-6" style={{ animationDelay: '100ms' }}>
          <div className="relative mx-auto max-w-xl lg:ml-auto">
            {/* Soft halo behind card */}
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-blue-100/70 via-indigo-50/50 to-slate-100/60 blur-xl"
            />

            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
              {/* Mockup Window Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  WriteFlow Client Workspace
                </span>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                  Live Sync
                </span>
              </div>

              {/* Request Card Body */}
              <div className="space-y-5 p-5 sm:p-6">
                {/* Header: Request ID + Title + Status */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                        REQ-2026-1042
                      </span>
                      <span className="text-xs text-slate-400">Technical Writing</span>
                    </div>
                    <h2 className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
                      API Integration &amp; Developer Guide
                    </h2>
                  </div>
                  <StatusBadge status="In Progress" />
                </div>

                {/* Metadata row: Delivery Date & Word Count */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-blue-600" />
                      Assigned Delivery Date
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">15 Dec 2026</p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <FileText className="h-3.5 w-3.5 text-indigo-600" />
                      Requested Scope
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">2,000 Words · Brief Attached</p>
                  </div>
                </div>

                {/* Small Progress Timeline */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Progress Timeline
                    </span>
                    <span className="text-[11px] font-medium text-blue-600">Step 4 of 5</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {HERO_TIMELINE.map((step) => {
                      const isDone = step.state === 'done';
                      const isCurrent = step.state === 'current';
                      return (
                        <div key={step.label} className="flex flex-col items-center text-center">
                          <div className="flex w-full items-center justify-center">
                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                                isDone
                                  ? 'bg-emerald-500 text-white'
                                  : isCurrent
                                    ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                                    : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {isDone ? (
                                <Check className="h-3 w-3" />
                              ) : isCurrent ? (
                                <Clock className="h-3 w-3" />
                              ) : (
                                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              )}
                            </span>
                          </div>
                          <span
                            className={`mt-1.5 text-[10px] leading-tight ${
                              isCurrent
                                ? 'font-semibold text-blue-700'
                                : isDone
                                  ? 'font-medium text-slate-700'
                                  : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Admin Message Preview */}
                <div className="animate-wf-float rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-indigo-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                        A
                      </div>
                      <span className="text-xs font-semibold text-slate-900">
                        Admin Team Update
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                      <MessageSquare className="h-3 w-3" />
                      Just now
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    &ldquo;Your technical outline has been reviewed and approved. Drafting is now
                    in progress for your December 15 delivery date.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
