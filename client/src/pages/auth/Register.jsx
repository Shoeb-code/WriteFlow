import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  IndianRupee,
  Loader2,
  Paperclip,
  Phone,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import Navbar from '../../components/homepage/Navbar';
import Footer from '../../components/homepage/Footer';
import { requestService } from '../../services/requestService';
import { pricingService } from '../../services/pricingService';
import {
  buildRequestPricingOptions,
  calculateQuote,
  formatINR,
  mapServiceCategoryToWorkType,
  normalizeIndianPhone,
  normalizePricingPlans,
  PRICING_PLANS,
  REQUEST_PRICING_OPTIONS,
  WORDS_PER_PAGE,
  WORK_TYPE_DESCRIPTIONS,
  WORK_TYPE_FIELDS,
  WORK_TYPES,
} from '../../utils/constants';
import { formatDate, formatFileSize } from '../../utils/formatDate';

const STEPS = [
  { id: 1, label: 'Contact Info' },
  { id: 2, label: 'Work Details' },
  { id: 3, label: 'Requirements & Files' },
  { id: 4, label: 'Deadline & Pricing' },
  { id: 5, label: 'Review & Submit' },
];

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
]);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 5;

function createSubmissionKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `wf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function Register() {
  const location = useLocation();

  const initialPrefill = useMemo(() => {
    if (location.state?.quote) return location.state.quote;
    try {
      const saved = sessionStorage.getItem('writeflow_pending_quote');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  const initialWorkType = initialPrefill?.category
    ? mapServiceCategoryToWorkType(initialPrefill.category)
    : 'Assignment';

  const initialPlan = REQUEST_PRICING_OPTIONS.some((p) => p.id === initialPrefill?.pricingPlan)
    ? initialPrefill.pricingPlan
    : 'Standard';

  const [step, setStep] = useState(1);
  const [livePlans, setLivePlans] = useState(PRICING_PLANS);
  const [liveTimeline, setLiveTimeline] = useState(null);
  const [submissionKey, setSubmissionKey] = useState(() => createSubmissionKey());
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [statusLookup, setStatusLookup] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [form, setForm] = useState({
    // Step 1
    name: '',
    phone: '',
    whatsappNumber: '',
    // Step 2
    workType: initialWorkType,
    customWorkType: '',
    subject: '',
    course: '',
    institution: '',
    semester: '',
    topic: '',
    numberOfPages: initialPrefill?.pages || 5,
    numberOfSubjects: '',
    numberOfExperiments: '',
    notebookType: '',
    // Step 3
    workFormat: 'Typed',
    language: 'English',
    description: '',
    additionalInstructions: '',
    // Step 4
    preferredCompletionDate: initialPrefill?.preferredDeliveryDate || '',
    deadlineNotes: '',
    pricingPlan: initialPlan,
  });

  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = 'Submit Work Request – WriteFlow';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, submittedResult]);

  useEffect(() => {
    let active = true;
    pricingService
      .getPublicPricing()
      .then((res) => {
        if (!active) return;
        const normalized = normalizePricingPlans(res?.plans || []);
        if (normalized.length > 0) {
          setLivePlans(normalized);
          setLiveTimeline(res?.content?.deliveryTimeline || null);
          setForm((prev) => {
            if (prev.pricingPlan === 'Not Sure') return prev;
            const exists = normalized.some(
              (p) => p.id.toLowerCase() === String(prev.pricingPlan).toLowerCase()
            );
            if (exists) return prev;
            const preferred = normalized.find((p) => p.recommended) || normalized[0];
            return { ...prev, pricingPlan: preferred.id };
          });
        }
      })
      .catch(() => {
        // Keep default fallback pricing options on transient network failure
      });
    return () => {
      active = false;
    };
  }, []);

  const pricingOptions = useMemo(() => buildRequestPricingOptions(livePlans), [livePlans]);

  const fieldConfig = WORK_TYPE_FIELDS[form.workType] || WORK_TYPE_FIELDS.Other;
  const minDate = getTodayIso();

  const quote = calculateQuote({
    pricingPlan: form.pricingPlan,
    pages: form.numberOfPages,
    plans: livePlans,
    timeline: liveTimeline,
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleFileChange = (e) => {
    const incoming = Array.from(e.target.files || []);
    e.target.value = '';
    if (!incoming.length) return;

    const validFiles = [];
    for (const file of incoming) {
      const ext = `.${(file.name.split('.').pop() || '').toLowerCase()}`;
      if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.type)) {
        toast.error(
          `Unsupported file "${file.name}". Allowed: PDF, DOC, DOCX, JPG, PNG.`
        );
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(`"${file.name}" exceeds the 10 MB size limit.`);
        continue;
      }
      validFiles.push(file);
    }

    setAttachments((prev) => {
      const combined = [...prev, ...validFiles];
      if (combined.length > MAX_FILES) {
        toast.error(`Maximum ${MAX_FILES} reference files allowed per request.`);
      }
      return combined.slice(0, MAX_FILES);
    });
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const validateStep = (targetStep) => {
    const nextErrors = {};

    if (targetStep === 1) {
      if (!form.name.trim() || form.name.trim().length < 2) {
        nextErrors.name = 'Please enter your full name (at least 2 characters).';
      }
      if (!normalizeIndianPhone(form.phone)) {
        nextErrors.phone = 'Please enter a valid 10-digit Indian mobile number.';
      }
      if (form.whatsappNumber.trim() && !normalizeIndianPhone(form.whatsappNumber)) {
        nextErrors.whatsappNumber = 'Please enter a valid 10-digit Indian WhatsApp number.';
      }
    }

    if (targetStep === 2) {
      if (!form.workType) {
        nextErrors.workType = 'Please select a type of work.';
      }
      if (form.workType === 'Other' && !form.customWorkType.trim()) {
        nextErrors.customWorkType = 'Please describe the type of work you need.';
      }
      const pagesNum = Number(form.numberOfPages);
      if (!Number.isInteger(pagesNum) || pagesNum < 1 || pagesNum > 2000) {
        nextErrors.numberOfPages = 'Please enter a valid whole number of pages (1–2000).';
      }
      if (
        fieldConfig.showExperiments &&
        form.numberOfExperiments !== '' &&
        (!Number.isInteger(Number(form.numberOfExperiments)) ||
          Number(form.numberOfExperiments) < 1)
      ) {
        nextErrors.numberOfExperiments = 'Number of experiments must be at least 1.';
      }
      if (
        fieldConfig.showNumberOfSubjects &&
        form.numberOfSubjects !== '' &&
        (!Number.isInteger(Number(form.numberOfSubjects)) || Number(form.numberOfSubjects) < 1)
      ) {
        nextErrors.numberOfSubjects = 'Number of subjects must be at least 1.';
      }
    }

    if (targetStep === 3) {
      if (!form.description.trim() || form.description.trim().length < 10) {
        nextErrors.description =
          'Please provide at least 10 characters describing your requirements.';
      }
      const pagesNum = Number(form.numberOfPages);
      if (!Number.isInteger(pagesNum) || pagesNum < 1 || pagesNum > 2000) {
        nextErrors.numberOfPages = 'Please enter a valid number of pages (1–2000).';
      }
    }

    if (targetStep === 4) {
      if (!form.preferredCompletionDate) {
        nextErrors.preferredCompletionDate = 'Please choose your preferred completion date.';
      } else if (form.preferredCompletionDate < minDate) {
        nextErrors.preferredCompletionDate = 'Completion date cannot be in the past.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmitRequest = async () => {
    // Re-validate steps 1-4 before sending
    for (const s of [1, 2, 3, 4]) {
      if (!validateStep(s)) {
        setStep(s);
        toast.error('Please review the highlighted fields before submitting.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('phone', form.phone.trim());
      if (form.whatsappNumber.trim()) {
        fd.append('whatsappNumber', form.whatsappNumber.trim());
      }
      fd.append('workType', form.workType);
      if (form.customWorkType.trim()) fd.append('customWorkType', form.customWorkType.trim());
      if (form.subject.trim()) fd.append('subject', form.subject.trim());
      if (form.course.trim()) fd.append('course', form.course.trim());
      if (form.institution.trim()) fd.append('institution', form.institution.trim());
      if (form.semester.trim()) fd.append('semester', form.semester.trim());
      if (form.topic.trim()) fd.append('topic', form.topic.trim());
      fd.append('numberOfPages', String(form.numberOfPages));
      fd.append('wordCount', String(Number(form.numberOfPages) * WORDS_PER_PAGE));

      if (fieldConfig.showNumberOfSubjects && form.numberOfSubjects) {
        fd.append('numberOfSubjects', String(form.numberOfSubjects));
      }
      if (fieldConfig.showExperiments && form.numberOfExperiments) {
        fd.append('numberOfExperiments', String(form.numberOfExperiments));
      }
      if (fieldConfig.showNotebookType && form.notebookType.trim()) {
        fd.append('notebookType', form.notebookType.trim());
      }
      if (fieldConfig.showFormat) {
        fd.append('workFormat', form.workFormat);
      }
      fd.append('language', form.language.trim() || 'English');
      fd.append('description', form.description.trim());
      if (form.additionalInstructions.trim()) {
        fd.append('additionalInstructions', form.additionalInstructions.trim());
      }

      fd.append('preferredCompletionDate', form.preferredCompletionDate);
      if (form.deadlineNotes.trim()) fd.append('deadlineNotes', form.deadlineNotes.trim());
      fd.append('pricingPlan', form.pricingPlan);
      fd.append('submissionKey', submissionKey);

      attachments.forEach((file) => {
        fd.append('attachments', file);
      });

      const responseData = await requestService.createRequest(fd);
      sessionStorage.removeItem('writeflow_pending_quote');
      setSubmittedResult(responseData);
      toast.success('Your work request has been submitted!');
    } catch (error) {
      toast.error(error.message || 'Failed to submit work request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySavedStatus = async () => {
    if (!submittedResult?.referenceId || !submittedResult?.trackingToken) return;
    setCheckingStatus(true);
    try {
      const data = await requestService.getReferenceStatus(
        submittedResult.referenceId,
        submittedResult.trackingToken
      );
      setStatusLookup(data.request);
    } catch (error) {
      toast.error(error.message || 'Unable to fetch request status');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleResetForNew = () => {
    setSubmittedResult(null);
    setStatusLookup(null);
    setStep(1);
    setAttachments([]);
    setErrors({});
    setSubmissionKey(createSubmissionKey());
    setForm((prev) => ({
      ...prev,
      topic: '',
      description: '',
      additionalInstructions: '',
      deadlineNotes: '',
    }));
  };

  const copyReference = async () => {
    if (!submittedResult?.referenceId) return;
    try {
      await navigator.clipboard.writeText(submittedResult.referenceId);
      toast.success('Reference number copied');
    } catch {
      toast.error('Copy failed—please note down the reference number manually.');
    }
  };

  if (submittedResult) {
    const savedReq = submittedResult.request;
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="rounded-md border border-[#DFD7CA] bg-white p-8 shadow-sm sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
                Submission Confirmed
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-slate-900">
                Your request has been submitted successfully!
              </h1>

              <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-md border border-[#D8CFC0] bg-[#FAF8F5] px-5 py-3.5">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Reference Number:
                </span>
                <span className="font-mono text-lg font-bold text-[#1E3A5F]">
                  {submittedResult.referenceId}
                </span>
                <button
                  type="button"
                  onClick={copyReference}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#CFC5B4] bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>

              <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-600">
                Please keep this reference number for future communication. Our team will review
                your requirements and contact you on{' '}
                <span className="font-semibold text-slate-900">
                  {savedReq?.clientInfo?.phone || form.phone}
                </span>{' '}
                to confirm the final pricing and completion timeline.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-5 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Work Type</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {savedReq?.workDetails?.workType || form.workType}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Preferred Completion</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatDate(savedReq?.preferredDeliveryDate || form.preferredCompletionDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Estimated Pricing</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {form.pricingPlan === 'Not Sure'
                    ? 'Admin will suggest'
                    : `${form.pricingPlan} · ${formatINR(quote.total)}`}
                </p>
              </div>
            </div>

            {statusLookup && (
              <div className="mt-6 rounded-md border border-blue-200 bg-blue-50/50 p-4 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">
                  Live Status Check ({statusLookup.referenceId}):{' '}
                  <span className="text-[#1E3A5F]">{statusLookup.status}</span>
                </p>
                <p className="mt-1 text-slate-600">
                  Confirmed in database · Last updated {formatDate(statusLookup.updatedAt)}
                </p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleVerifySavedStatus}
                disabled={checkingStatus}
                className="inline-flex items-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#F3EFE8]"
              >
                {checkingStatus && <Loader2 className="h-4 w-4 animate-spin" />}
                Check Saved Status
              </button>
              <button
                type="button"
                onClick={handleResetForNew}
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3A5F]"
              >
                Submit Another Request
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Return Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
        {/* Page Heading */}
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
            Work Request Form · No Account Required
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Tell Us About Your Work
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Share your requirements, provide the necessary details, and our team will contact you
            to confirm the request and delivery timeline.
          </p>
        </div>

        {/* Multi-Step Progress Indicator */}
        <nav aria-label="Form progress" className="mt-10">
          <ol className="grid grid-cols-5 gap-2 sm:gap-3">
            {STEPS.map((item) => {
              const isCompleted = step > item.id;
              const isCurrent = step === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={item.id > step}
                    onClick={() => {
                      if (item.id < step) setStep(item.id);
                    }}
                    className={`flex w-full flex-col items-center rounded-md border px-2 py-2.5 text-center transition-colors ${
                      isCurrent
                        ? 'border-[#1E3A5F] bg-white shadow-xs'
                        : isCompleted
                          ? 'border-[#CFC5B4] bg-[#F3EFE8] hover:bg-white'
                          : 'cursor-default border-[#E6DFD3] bg-[#FAF8F5] opacity-65'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? 'bg-slate-900 text-white'
                          : isCompleted
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#E6DFD3] text-slate-600'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.id}
                    </span>
                    <span className="mt-1.5 hidden text-[11px] font-medium text-slate-700 sm:block">
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-center text-xs font-medium text-slate-500 sm:hidden">
            Step {step} of 5: {STEPS[step - 1].label}
          </p>
        </nav>

        {/* Main Form Card */}
        <div className="mt-6 rounded-md border border-[#DFD7CA] bg-white p-6 shadow-sm sm:p-10">
          {/* STEP 1: Contact Information */}
          {step === 1 && (
            <section aria-labelledby="step-1-heading" className="space-y-6">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-1-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Contact Information
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  We only need your name and phone number so our team can reach you directly.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="req-name" className="block text-sm font-medium text-slate-800">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Enter your full name"
                    className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.name
                        ? 'border-rose-400 focus:ring-rose-100'
                        : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="req-phone" className="block text-sm font-medium text-slate-800">
                    Phone Number <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">
                      +91
                    </span>
                    <input
                      id="req-phone"
                      type="tel"
                      inputMode="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="9876543210"
                      className={`block w-full rounded-md border bg-white py-2.5 pl-11 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'border-rose-400 focus:ring-rose-100'
                          : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Primary 10-digit Indian mobile number for updates.
                  </p>
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="req-whatsapp" className="block text-sm font-medium text-slate-800">
                    WhatsApp Number <span className="text-xs font-normal text-slate-400">(Optional)</span>
                  </label>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">
                      +91
                    </span>
                    <input
                      id="req-whatsapp"
                      type="tel"
                      inputMode="tel"
                      value={form.whatsappNumber}
                      onChange={(e) => updateField('whatsappNumber', e.target.value)}
                      placeholder="If different from phone number"
                      className={`block w-full rounded-md border bg-white py-2.5 pl-11 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.whatsappNumber
                          ? 'border-rose-400 focus:ring-rose-100'
                          : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Leave blank if same as your phone number.
                  </p>
                  {errors.whatsappNumber && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.whatsappNumber}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-4 text-xs text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
                <span>
                  No email ID, username, or password is required. Your phone number is kept strictly
                  private and used only by our team to coordinate your work request.
                </span>
              </div>
            </section>
          )}

          {/* STEP 2: Type of Work & Academic / Work Details */}
          {step === 2 && (
            <section aria-labelledby="step-2-heading" className="space-y-8">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-2-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Type of Work &amp; Details
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Choose what you need help with so we only ask for the details that apply.
                </p>
              </div>

              {/* Work Type Cards */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-800">
                  Select Type of Work <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {WORK_TYPES.map((type) => {
                    const active = form.workType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => updateField('workType', type)}
                        className={`flex flex-col items-start rounded-md border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#1E3A5F] bg-[#F3EFE8] ring-1 ring-[#1E3A5F]'
                            : 'border-[#DFD7CA] bg-white hover:border-slate-400 hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">{type}</span>
                          {active && <Check className="h-4 w-4 text-[#1E3A5F]" />}
                        </div>
                        <span className="mt-1 text-[11px] leading-snug text-slate-500">
                          {WORK_TYPE_DESCRIPTIONS[type]}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.workType && (
                  <p className="text-xs font-medium text-rose-600">{errors.workType}</p>
                )}
              </div>

              {form.workType === 'Other' && (
                <div>
                  <label htmlFor="req-custom-type" className="block text-sm font-medium text-slate-800">
                    Describe Type of Work <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-custom-type"
                    type="text"
                    value={form.customWorkType}
                    onChange={(e) => updateField('customWorkType', e.target.value)}
                    placeholder="e.g., Case study summary, PPT content, presentation script..."
                    className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.customWorkType
                        ? 'border-rose-400 focus:ring-rose-100'
                        : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                    }`}
                  />
                  {errors.customWorkType && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.customWorkType}</p>
                  )}
                </div>
              )}

              {/* Relevant Academic / Work Details */}
              <div className="grid grid-cols-1 gap-5 border-t border-[#E6DFD3] pt-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="req-topic" className="block text-sm font-medium text-slate-800">
                    {fieldConfig.topicLabel}
                  </label>
                  <input
                    id="req-topic"
                    type="text"
                    value={form.topic}
                    onChange={(e) => updateField('topic', e.target.value)}
                    placeholder="Enter the main topic or title"
                    className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                {fieldConfig.showSubject && (
                  <div>
                    <label htmlFor="req-subject" className="block text-sm font-medium text-slate-800">
                      Subject Name
                    </label>
                    <input
                      id="req-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => updateField('subject', e.target.value)}
                      placeholder="e.g., Computer Networks, Economics"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}

                {fieldConfig.showCourse && (
                  <div>
                    <label htmlFor="req-course" className="block text-sm font-medium text-slate-800">
                      Course / Class
                    </label>
                    <input
                      id="req-course"
                      type="text"
                      value={form.course}
                      onChange={(e) => updateField('course', e.target.value)}
                      placeholder="e.g., B.Tech CSE, MBA, Class 12"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}

                {fieldConfig.showInstitution && (
                  <div>
                    <label htmlFor="req-institution" className="block text-sm font-medium text-slate-800">
                      College / University / School Name
                    </label>
                    <input
                      id="req-institution"
                      type="text"
                      value={form.institution}
                      onChange={(e) => updateField('institution', e.target.value)}
                      placeholder="Enter your institution name"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}

                {fieldConfig.showSemester && (
                  <div>
                    <label htmlFor="req-semester" className="block text-sm font-medium text-slate-800">
                      Semester / Year <span className="text-xs font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      id="req-semester"
                      type="text"
                      value={form.semester}
                      onChange={(e) => updateField('semester', e.target.value)}
                      placeholder="e.g., Semester 4 / 2nd Year"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}

                {fieldConfig.showNotebookType && (
                  <div>
                    <label htmlFor="req-notebook-type" className="block text-sm font-medium text-slate-800">
                      Notebook Type <span className="text-xs font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      id="req-notebook-type"
                      type="text"
                      value={form.notebookType}
                      onChange={(e) => updateField('notebookType', e.target.value)}
                      placeholder="e.g., Ruled, Unruled, Interleaf"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="req-pages" className="block text-sm font-medium text-slate-800">
                    Total Number of Pages <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-pages"
                    type="number"
                    min={1}
                    max={2000}
                    value={form.numberOfPages}
                    onChange={(e) => updateField('numberOfPages', e.target.value)}
                    className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.numberOfPages
                        ? 'border-rose-400 focus:ring-rose-100'
                        : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                    }`}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Approximately {WORDS_PER_PAGE} words per page.
                  </p>
                  {errors.numberOfPages && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.numberOfPages}</p>
                  )}
                </div>

                {fieldConfig.showNumberOfSubjects && (
                  <div>
                    <label htmlFor="req-subjects-count" className="block text-sm font-medium text-slate-800">
                      Number of Subjects <span className="text-xs font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      id="req-subjects-count"
                      type="number"
                      min={1}
                      max={50}
                      value={form.numberOfSubjects}
                      onChange={(e) => updateField('numberOfSubjects', e.target.value)}
                      placeholder="e.g., 1"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                    {errors.numberOfSubjects && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.numberOfSubjects}
                      </p>
                    )}
                  </div>
                )}

                {fieldConfig.showExperiments && (
                  <div>
                    <label htmlFor="req-experiments" className="block text-sm font-medium text-slate-800">
                      Number of Experiments
                    </label>
                    <input
                      id="req-experiments"
                      type="number"
                      min={1}
                      max={200}
                      value={form.numberOfExperiments}
                      onChange={(e) => updateField('numberOfExperiments', e.target.value)}
                      placeholder="e.g., 10"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                    {errors.numberOfExperiments && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.numberOfExperiments}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* STEP 3: Work Requirements & Reference Documents */}
          {step === 3 && (
            <section aria-labelledby="step-3-heading" className="space-y-6">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-3-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Work Requirements &amp; Reference Documents
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Explain your expectations and attach question sheets, syllabus, or reference files.
                </p>
              </div>

              <div>
                <label htmlFor="req-description" className="block text-sm font-medium text-slate-800">
                  Detailed Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="req-description"
                  rows={5}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe your work requirements, topics, instructions, and any specific formatting guidelines..."
                  className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.description
                      ? 'border-rose-400 focus:ring-rose-100'
                      : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="req-pages-step3" className="block text-sm font-medium text-slate-800">
                    Number of Pages <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-pages-step3"
                    type="number"
                    min={1}
                    max={2000}
                    value={form.numberOfPages}
                    onChange={(e) => updateField('numberOfPages', e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                {fieldConfig.showFormat && (
                  <div>
                    <label htmlFor="req-format" className="block text-sm font-medium text-slate-800">
                      Handwritten or Typed Work
                    </label>
                    <select
                      id="req-format"
                      value={form.workFormat}
                      onChange={(e) => updateField('workFormat', e.target.value)}
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    >
                      <option value="Typed">Typed (Digital Document)</option>
                      <option value="Handwritten">Handwritten</option>
                      <option value="Not Sure">Not Sure</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="req-language" className="block text-sm font-medium text-slate-800">
                    Language Preference
                  </label>
                  <select
                    id="req-language"
                    value={form.language}
                    onChange={(e) => updateField('language', e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Bilingual (English / Hindi)">Bilingual (English / Hindi)</option>
                    <option value="Other">Other (mention in instructions)</option>
                  </select>
                </div>

                {fieldConfig.showExperiments && (
                  <div>
                    <label htmlFor="req-exp-step3" className="block text-sm font-medium text-slate-800">
                      Number of Experiments
                    </label>
                    <input
                      id="req-exp-step3"
                      type="number"
                      min={1}
                      max={200}
                      value={form.numberOfExperiments}
                      onChange={(e) => updateField('numberOfExperiments', e.target.value)}
                      placeholder="e.g., 10"
                      className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="req-instructions" className="block text-sm font-medium text-slate-800">
                  Special Instructions <span className="text-xs font-normal text-slate-400">(Optional)</span>
                </label>
                <textarea
                  id="req-instructions"
                  rows={3}
                  value={form.additionalInstructions}
                  onChange={(e) => updateField('additionalInstructions', e.target.value)}
                  placeholder="Font style, citation format, diagrams needed, or teacher guidelines..."
                  className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>

              {/* File Upload */}
              <div className="space-y-3 border-t border-[#E6DFD3] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-800">
                    Reference Documents <span className="text-xs font-normal text-slate-400">(Optional)</span>
                  </label>
                  <span className="text-xs text-slate-500">
                    PDF, DOC, DOCX, JPG, PNG · Max 10 MB each (up to {MAX_FILES} files)
                  </span>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#C7B8A1] bg-[#FAF8F5] px-6 py-7 text-center transition-colors hover:border-[#1E3A5F] hover:bg-[#F3EFE8]">
                  <UploadCloud className="h-7 w-7 text-[#1E3A5F]" />
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    Click to upload assignment questions, syllabus, lab sheets, or images
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {attachments.length} of {MAX_FILES} files selected
                  </p>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {attachments.length > 0 && (
                  <ul className="space-y-2">
                    {attachments.map((file, idx) => (
                      <li
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-md border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                          <span className="truncate font-medium text-slate-800">{file.name}</span>
                          <span className="shrink-0 text-slate-400">
                            ({formatFileSize(file.size)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-rose-600 hover:bg-rose-50"
                          aria-label={`Remove ${file.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}

          {/* STEP 4: Deadline & Pricing Preference */}
          {step === 4 && (
            <section aria-labelledby="step-4-heading" className="space-y-8">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-4-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  When Do You Need This Work?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Choose your preferred completion date and estimated pricing plan.
                </p>
              </div>

              {/* Preferred Date */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="req-date" className="block text-sm font-medium text-slate-800">
                    Preferred Completion Date <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="req-date"
                      type="date"
                      min={minDate}
                      value={form.preferredCompletionDate}
                      onChange={(e) => updateField('preferredCompletionDate', e.target.value)}
                      className={`block w-full rounded-md border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.preferredCompletionDate
                          ? 'border-rose-400 focus:ring-rose-100'
                          : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                      }`}
                    />
                  </div>
                  {form.preferredCompletionDate && (
                    <p className="mt-1.5 text-xs font-medium text-[#1E3A5F]">
                      Selected: {formatDate(form.preferredCompletionDate)} (subject to admin
                      confirmation)
                    </p>
                  )}
                  {errors.preferredCompletionDate && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.preferredCompletionDate}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="req-deadline-note" className="block text-sm font-medium text-slate-800">
                    Additional Deadline Information{' '}
                    <span className="text-xs font-normal text-slate-400">(Optional)</span>
                  </label>
                  <input
                    id="req-deadline-note"
                    type="text"
                    value={form.deadlineNotes}
                    onChange={(e) => updateField('deadlineNotes', e.target.value)}
                    placeholder="e.g., Need morning submission before 11 AM"
                    className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>
              </div>

              {/* Pricing Preference */}
              <div className="space-y-3 border-t border-[#E6DFD3] pt-6">
                <label className="block text-sm font-semibold text-slate-800">
                  Pricing Preference
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {pricingOptions.map((option) => {
                    const active = form.pricingPlan === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => updateField('pricingPlan', option.id)}
                        className={`flex flex-col items-start rounded-md border p-4 text-left transition-all ${
                          active
                            ? 'border-[#1E3A5F] bg-[#F3EFE8] ring-1 ring-[#1E3A5F]'
                            : 'border-[#DFD7CA] bg-white hover:border-slate-400'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">{option.label}</span>
                          {option.badge && (
                            <span className="rounded-sm bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              {option.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {option.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Estimated Price Banner */}
              <div className="flex flex-col justify-between gap-4 rounded-md border border-[#1E293B] bg-[#132238] p-6 text-white sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#E8DFD1]">
                    <IndianRupee className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C7B8A1]">
                      Estimated Amount ({form.pricingPlan})
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      {form.pricingPlan === 'Not Sure'
                        ? `${quote.pages} pages · Admin will suggest a suitable rate upon review`
                        : `${quote.pages} ${quote.pages === 1 ? 'page' : 'pages'} × ₹${quote.plan.pricePerPage}/page`}
                    </p>
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="font-serif text-3xl font-semibold text-white">
                    {form.pricingPlan === 'Not Sure' ? 'Admin Review' : formatINR(quote.total)}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Final price confirmed by admin · No payment collected now
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* STEP 5: Review & Submit */}
          {step === 5 && (
            <section aria-labelledby="step-5-heading" className="space-y-6">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-5-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Review Your Request
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Double-check your details before submitting. You can jump back to any step to
                  make edits.
                </p>
              </div>

              <div className="space-y-4">
                {/* Summary Block 1 */}
                <div className="rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A6A56]">
                      1. Contact Information
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <span className="text-xs text-slate-500">Full Name</span>
                      <p className="font-medium text-slate-900">{form.name}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Phone Number</span>
                      <p className="font-medium text-slate-900">{form.phone}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">WhatsApp Number</span>
                      <p className="font-medium text-slate-900">
                        {form.whatsappNumber.trim() || 'Same as phone'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary Block 2 */}
                <div className="rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A6A56]">
                      2. Work Details
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <span className="text-xs text-slate-500">Type of Work</span>
                      <p className="font-medium text-slate-900">
                        {form.workType === 'Other' && form.customWorkType
                          ? `Other (${form.customWorkType})`
                          : form.workType}
                      </p>
                    </div>
                    {form.topic && (
                      <div>
                        <span className="text-xs text-slate-500">{fieldConfig.topicLabel}</span>
                        <p className="font-medium text-slate-900">{form.topic}</p>
                      </div>
                    )}
                    {form.subject && (
                      <div>
                        <span className="text-xs text-slate-500">Subject</span>
                        <p className="font-medium text-slate-900">{form.subject}</p>
                      </div>
                    )}
                    {form.course && (
                      <div>
                        <span className="text-xs text-slate-500">Course / Class</span>
                        <p className="font-medium text-slate-900">{form.course}</p>
                      </div>
                    )}
                    {form.institution && (
                      <div>
                        <span className="text-xs text-slate-500">Institution</span>
                        <p className="font-medium text-slate-900">{form.institution}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-xs text-slate-500">Pages</span>
                      <p className="font-medium text-slate-900">
                        {form.numberOfPages} pages (~{quote.wordCount.toLocaleString()} words)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary Block 3 */}
                <div className="rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A6A56]">
                      3. Requirements &amp; Attachments
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {form.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                    {fieldConfig.showFormat && (
                      <span>
                        Format: <strong className="text-slate-800">{form.workFormat}</strong>
                      </span>
                    )}
                    <span>
                      Language: <strong className="text-slate-800">{form.language}</strong>
                    </span>
                    <span>
                      Attachments:{' '}
                      <strong className="text-slate-800">
                        {attachments.length > 0
                          ? attachments.map((f) => f.name).join(', ')
                          : 'None'}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Summary Block 4 */}
                <div className="rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A6A56]">
                      4. Deadline &amp; Estimated Pricing
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="text-xs font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <span className="text-xs text-slate-500">Preferred Completion Date</span>
                      <p className="font-medium text-slate-900">
                        {formatDate(form.preferredCompletionDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Estimated Total</span>
                      <p className="font-semibold text-[#1E3A5F]">
                        {form.pricingPlan === 'Not Sure'
                          ? 'Not Sure – Admin will suggest'
                          : `${form.pricingPlan} (${formatINR(quote.total)})`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 border-t border-[#E6DFD3] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1E3A5F]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitRequest}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A5F] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Work Request
                </button>
              )}
            </div>

            {step === 5 && (
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500 sm:justify-end">
                <Phone className="h-3.5 w-3.5 text-[#1E3A5F]" />
                After submitting your request, our team will review your requirements and contact
                you on your provided phone number.
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
