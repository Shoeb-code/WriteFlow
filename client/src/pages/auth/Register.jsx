import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Check,
  CheckCircle2,
  Copy,
  Feather,
  Loader2,
  Paperclip,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import Navbar from '../../components/homepage/Navbar';
import Footer from '../../components/homepage/Footer';
import SearchableCombobox from '../../components/common/SearchableCombobox';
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
  WORDS_PER_PAGE,
  WORK_TYPE_FIELDS,
  WORK_TYPES,
} from '../../utils/constants';
import {
  COURSE_OPTIONS,
  DEADLINE_QUICK_DAYS,
  DESCRIPTION_TEMPLATES,
  NOTEBOOK_TYPE_OPTIONS,
  PAGE_PRESETS,
  SUBJECT_OPTIONS,
} from '../../utils/requestFormPresets';
import { formatDate, formatFileSize } from '../../utils/formatDate';

const STEPS = [
  { id: 1, title: 'Contact' },
  { id: 2, title: 'Work Details' },
  { id: 3, title: 'Requirements' },
  { id: 4, title: 'Review & Submit' },
];

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
]);
const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function getDateIsoOffset(offsetDays = 0) {
  const now = new Date();
  const future = new Date(now.getTime() + offsetDays * 86400000);
  const year = future.getFullYear();
  const month = String(future.getMonth() + 1).padStart(2, '0');
  const day = String(future.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createSubmissionKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `wf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function Register() {
  const location = useLocation();
  const formTopRef = useRef(null);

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

  const minDate = getDateIsoOffset(0);
  const defaultDeadline =
    initialPrefill?.preferredDeliveryDate && initialPrefill.preferredDeliveryDate >= minDate
      ? initialPrefill.preferredDeliveryDate
      : getDateIsoOffset(3);

  const [step, setStep] = useState(1);
  const [livePlans, setLivePlans] = useState(PRICING_PLANS);
  const [liveTimeline, setLiveTimeline] = useState(null);
  const [submissionKey, setSubmissionKey] = useState(() => createSubmissionKey());
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [statusLookup, setStatusLookup] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [languageChoice, setLanguageChoice] = useState('English');

  // Step 4 Phone OTP verification states (strictly reserved for Step 4)
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerifiedPhone, setOtpVerifiedPhone] = useState('');
  const [otpVerificationToken, setOtpVerificationToken] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [demoOtpBanner, setDemoOtpBanner] = useState('');

  const [form, setForm] = useState({
    // Step 1: Contact Details
    name: '',
    phone: '',
    whatsappNumber: '',
    // Step 2: Work Details
    workType: initialWorkType,
    customWorkType: '',
    subject: '',
    course: '',
    topic: '',
    numberOfPages: initialPrefill?.pages || 10,
    numberOfExperiments: '',
    notebookType: '',
    // Step 3: Requirements & Attachments
    description: '',
    workFormat: 'Typed',
    customLanguage: '',
    preferredCompletionDate: defaultDeadline,
    pricingPlan: initialPrefill?.pricingPlan || 'Standard',
  });

  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = 'Submit Your Work Request – WriteFlow';
  }, []);

  useEffect(() => {
    if (formTopRef.current) {
      formTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const pricingOptions = useMemo(() => buildRequestPricingOptions(livePlans), [livePlans]);
  const fieldConfig = WORK_TYPE_FIELDS[form.workType] || WORK_TYPE_FIELDS.Other;
  const normalizedPhone = normalizeIndianPhone(form.phone);
  const resolvedWhatsapp = sameAsMobile
    ? normalizedPhone || form.phone.trim()
    : normalizeIndianPhone(form.whatsappNumber) || form.whatsappNumber.trim() || 'Not provided';

  const isCurrentPhoneVerified =
    Boolean(normalizedPhone) &&
    otpVerifiedPhone === normalizedPhone &&
    Boolean(otpVerificationToken);

  const resolvedLanguage =
    languageChoice === 'Other' ? form.customLanguage.trim() || 'Other' : languageChoice;

  const quote = calculateQuote({
    pricingPlan: form.pricingPlan,
    pages: form.numberOfPages,
    plans: livePlans,
    timeline: liveTimeline,
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    if (key === 'phone') {
      const nextNorm = normalizeIndianPhone(value);
      if (nextNorm !== otpVerifiedPhone) {
        setOtpVerifiedPhone('');
        setOtpVerificationToken('');
        setOtpSent(false);
        setOtpInput('');
        setResendCooldown(0);
        setDemoOtpBanner('');
      }
    }

    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const appendDescriptionTemplate = (snippet) => {
    setForm((prev) => {
      const current = prev.description.trim();
      const nextText = current ? `${current}\n${snippet}` : snippet;
      return { ...prev, description: nextText };
    });
    setErrors((prev) => {
      if (!prev.description) return prev;
      const next = { ...prev };
      delete next.description;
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
        toast.error(`Unsupported file "${file.name}". Allowed: PDF, DOC, DOCX, JPG, PNG.`);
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
        toast.error(`Maximum ${MAX_FILES} reference files allowed.`);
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
      if (!sameAsMobile && form.whatsappNumber.trim() && !normalizeIndianPhone(form.whatsappNumber)) {
        nextErrors.whatsappNumber = 'Please enter a valid 10-digit Indian WhatsApp number.';
      }
    }

    if (targetStep === 2) {
      if (!form.workType) {
        nextErrors.workType = 'Please select a work category.';
      }
      if (form.workType === 'Other' && !form.customWorkType.trim()) {
        nextErrors.customWorkType = 'Please specify the work category.';
      }
      if (!form.subject.trim()) {
        nextErrors.subject = 'Please enter or select a subject.';
      }
      if (!form.topic.trim() || form.topic.trim().length < 2) {
        nextErrors.topic = 'Please enter the topic or work title.';
      }
      const pagesNum = Number(form.numberOfPages);
      if (!Number.isInteger(pagesNum) || pagesNum < 1 || pagesNum > 2000) {
        nextErrors.numberOfPages = 'Please enter a number of pages between 1 and 2000.';
      }
      if (
        fieldConfig.showExperiments &&
        form.numberOfExperiments !== '' &&
        (!Number.isInteger(Number(form.numberOfExperiments)) || Number(form.numberOfExperiments) < 1)
      ) {
        nextErrors.numberOfExperiments = 'Number of experiments must be at least 1.';
      }
    }

    if (targetStep === 3) {
      if (!form.description.trim() || form.description.trim().length < 10) {
        nextErrors.description = 'Please enter work instructions (at least 10 characters).';
      }
      if (languageChoice === 'Other' && !form.customLanguage.trim()) {
        nextErrors.customLanguage = 'Please specify your preferred language.';
      }
      if (!form.preferredCompletionDate) {
        nextErrors.preferredCompletionDate = 'Please select a preferred completion date.';
      } else if (form.preferredCompletionDate < minDate) {
        nextErrors.preferredCompletionDate = 'Completion date cannot be in the past.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(4, prev + 1));
    }
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSendOtp = async () => {
    if (otpSending || resendCooldown > 0) return;

    if (!normalizedPhone) {
      toast.error('Please enter a valid 10-digit mobile number in Step 1.');
      setStep(1);
      return;
    }

    setOtpSending(true);
    try {
      const data = await requestService.sendPhoneOtp(form.phone.trim());
      setOtpSent(true);
      setResendCooldown(data.resendCooldownSeconds || 60);
      setDemoOtpBanner(data.demoOtp || '');
      setErrors((prev) => {
        const next = { ...prev };
        delete next.otp;
        return next;
      });
      toast.success(`OTP sent to ${data.maskedPhone || normalizedPhone}`);
    } catch (error) {
      toast.error(error.message || 'Unable to send OTP right now.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyPhoneNumber = async () => {
    if (otpVerifying || !normalizedPhone) return;

    if (!/^\d{6}$/.test(otpInput.trim())) {
      setErrors((prev) => ({ ...prev, otp: 'Please enter the 6-digit verification code.' }));
      return;
    }

    setOtpVerifying(true);
    try {
      const res = await requestService.verifyPhoneOtp({
        phone: form.phone.trim(),
        otp: otpInput.trim(),
      });
      setOtpVerifiedPhone(res.phone);
      setOtpVerificationToken(res.otpVerificationToken);
      setDemoOtpBanner('');
      setErrors((prev) => {
        const next = { ...prev };
        delete next.otp;
        return next;
      });
      toast.success('Phone number verified');
    } catch (error) {
      const msg = error.message || 'Invalid or expired OTP.';
      setErrors((prev) => ({ ...prev, otp: msg }));
      toast.error(msg);
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (submitting) return;

    for (const s of [1, 2, 3]) {
      if (!validateStep(s)) {
        setStep(s);
        toast.error('Please review the highlighted fields.');
        return;
      }
    }

    if (!isCurrentPhoneVerified) {
      setErrors((prev) => ({
        ...prev,
        otp: 'Please verify your phone number before submitting.',
      }));
      toast.error('Phone verification is required.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('phone', form.phone.trim());
      if (!sameAsMobile && form.whatsappNumber.trim()) {
        fd.append('whatsappNumber', form.whatsappNumber.trim());
      }
      fd.append('otpVerificationToken', otpVerificationToken);

      fd.append('workType', form.workType);
      if (form.workType === 'Other' && form.customWorkType.trim()) {
        fd.append('customWorkType', form.customWorkType.trim());
      }
      fd.append('subject', form.subject.trim());
      if (form.course.trim()) fd.append('course', form.course.trim());
      fd.append('topic', form.topic.trim());
      fd.append('numberOfPages', String(form.numberOfPages));
      fd.append('wordCount', String(Number(form.numberOfPages) * WORDS_PER_PAGE));

      if (fieldConfig.showExperiments && form.numberOfExperiments) {
        fd.append('numberOfExperiments', String(form.numberOfExperiments));
      }
      if (fieldConfig.showNotebookType && form.notebookType.trim()) {
        fd.append('notebookType', form.notebookType.trim());
      }

      fd.append('workFormat', form.workFormat);
      fd.append('language', resolvedLanguage);
      fd.append('description', form.description.trim());
      fd.append('preferredCompletionDate', form.preferredCompletionDate);
      fd.append('pricingPlan', form.pricingPlan);
      fd.append('submissionKey', submissionKey);

      attachments.forEach((file) => {
        fd.append('attachments', file);
      });

      const responseData = await requestService.createRequest(fd);
      sessionStorage.removeItem('writeflow_pending_quote');
      setSubmittedResult(responseData);
      toast.success('Your Work Request Has Been Submitted!');
    } catch (error) {
      toast.error(error.message || 'Unable to submit work request. Please try again.');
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
      toast.error(error.message || 'Unable to check saved status');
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
    setOtpSent(false);
    setOtpInput('');
    setOtpVerifiedPhone('');
    setOtpVerificationToken('');
    setResendCooldown(0);
    setDemoOtpBanner('');
    setSubmissionKey(createSubmissionKey());
    setForm((prev) => ({
      ...prev,
      topic: '',
      description: '',
    }));
  };

  const copyReference = async () => {
    if (!submittedResult?.referenceId) return;
    try {
      await navigator.clipboard.writeText(submittedResult.referenceId);
      toast.success('Reference ID copied');
    } catch {
      toast.error('Please note down the reference ID manually.');
    }
  };

  const progressPercent = (step / STEPS.length) * 100;

  if (submittedResult) {
    const savedReq = submittedResult.request;
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-[640px] px-4 py-12 sm:px-6 sm:py-16">
          <div className="rounded-xl border border-slate-200 bg-white p-7 sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="mt-5 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                Phone Verified ({savedReq?.clientInfo?.phone || normalizedPhone})
              </span>

              <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
                Your Work Request Has Been Submitted!
              </h1>

              <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Reference ID
                </span>
                <span className="font-mono text-base font-semibold text-slate-900">
                  {submittedResult.referenceId}
                </span>
                <button
                  type="button"
                  onClick={copyReference}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3 w-3" />
                  Copy
                </button>
              </div>

              <p className="mx-auto mt-4 max-w-md text-sm text-slate-600">
                Our team will review your request and contact you shortly.
              </p>
            </div>

            <dl className="mt-7 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Work Category</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {savedReq?.workDetails?.workType || form.workType}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Completion Date</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {formatDate(savedReq?.preferredDeliveryDate || form.preferredCompletionDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Estimated Pricing</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {form.pricingPlan === 'Not Sure'
                    ? 'Admin suggests'
                    : `${form.pricingPlan} · ${formatINR(quote.total)}`}
                </dd>
              </div>
            </dl>

            {statusLookup && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
                <span className="font-medium text-slate-900">
                  Saved Status ({statusLookup.referenceId}):
                </span>{' '}
                <span className="font-semibold text-blue-700">{statusLookup.status}</span>
              </div>
            )}

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
              >
                Back to Home
              </Link>
              <button
                type="button"
                onClick={handleVerifySavedStatus}
                disabled={checkingStatus}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:w-auto"
              >
                {checkingStatus && <Loader2 className="h-4 w-4 animate-spin" />}
                Check Saved Status
              </button>
              <button
                type="button"
                onClick={handleResetForNew}
                className="cursor-pointer px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Submit another request
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 antialiased">
      <Navbar />

      <main
        ref={formTopRef}
        className="mx-auto max-w-[780px] scroll-mt-16 px-4 py-8 sm:px-6 sm:py-12"
      >
        {/* Minimal SaaS Header */}
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500">
            <Feather className="h-3.5 w-3.5 text-blue-600" />
            <span>WriteFlow</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Submit Your Work Request
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Share your requirements and our team will get in touch.
          </p>
        </header>

        {/* Refined 4-Step Progress Indicator */}
        <nav aria-label="Form Progress" className="mb-6">
          {/* Desktop / Tablet Connected Stepper */}
          <div className="hidden items-center sm:flex">
            {STEPS.map((item, idx) => {
              const isCompleted = step > item.id;
              const isCurrent = step === item.id;
              return (
                <Fragment key={item.id}>
                  <button
                    type="button"
                    disabled={!isCompleted}
                    onClick={() => {
                      if (isCompleted) setStep(item.id);
                    }}
                    className={`flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 text-left transition-colors ${
                      isCompleted ? 'cursor-pointer hover:bg-slate-100/80' : 'cursor-default'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : isCompleted
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-300 bg-white text-slate-400'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.id}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        isCurrent
                          ? 'text-slate-900'
                          : isCompleted
                            ? 'text-slate-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`mx-2 h-px flex-1 ${
                        step > item.id ? 'bg-emerald-200' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>

          {/* Mobile Compact Stepper */}
          <div className="space-y-2.5 sm:hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-500">Step {step} of 4</span>
              <span className="font-semibold text-slate-900">{STEPS[step - 1].title}</span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </nav>

        {/* Main White Surface Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-8">
          {/* STEP 1 – CONTACT DETAILS */}
          {step === 1 && (
            <section aria-labelledby="step-1-heading" className="space-y-6">
              <div>
                <h2 id="step-1-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Let&apos;s start with your details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Tell us how we can reach you about your work request.
                </p>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <label htmlFor="req-name" className="block text-sm font-medium text-slate-700">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Enter your full name"
                    className={`mt-1.5 block h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      errors.name
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                        : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="req-phone" className="block text-sm font-medium text-slate-700">
                    Mobile Number <span className="text-rose-600">*</span>
                  </label>
                  <div
                    className={`mt-1.5 flex h-10 overflow-hidden rounded-lg border bg-white transition-colors focus-within:ring-2 ${
                      errors.phone
                        ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-100'
                        : 'border-slate-300 focus-within:border-blue-600 focus-within:ring-blue-600/15'
                    }`}
                  >
                    <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600">
                      +91
                    </span>
                    <input
                      id="req-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="9876543210"
                      className="h-full flex-1 bg-transparent px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                  )}
                </div>

                <div className="pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={sameAsMobile}
                      onChange={(e) => {
                        setSameAsMobile(e.target.checked);
                        if (e.target.checked) updateField('whatsappNumber', '');
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    WhatsApp number is same as mobile number.
                  </label>
                </div>

                {!sameAsMobile && (
                  <div>
                    <label
                      htmlFor="req-whatsapp"
                      className="block text-sm font-medium text-slate-700"
                    >
                      WhatsApp Number{' '}
                      <span className="text-xs font-normal text-slate-400">(Optional)</span>
                    </label>
                    <div
                      className={`mt-1.5 flex h-10 overflow-hidden rounded-lg border bg-white transition-colors focus-within:ring-2 ${
                        errors.whatsappNumber
                          ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-100'
                          : 'border-slate-300 focus-within:border-blue-600 focus-within:ring-blue-600/15'
                      }`}
                    >
                      <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600">
                        +91
                      </span>
                      <input
                        id="req-whatsapp"
                        type="tel"
                        inputMode="numeric"
                        value={form.whatsappNumber}
                        onChange={(e) => updateField('whatsappNumber', e.target.value)}
                        placeholder="9876543210"
                        className="h-full flex-1 bg-transparent px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                    {errors.whatsappNumber && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.whatsappNumber}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* STEP 2 – WORK DETAILS */}
          {step === 2 && (
            <section aria-labelledby="step-2-heading" className="space-y-6">
              <div>
                <h2 id="step-2-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                  What do you need help with?
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select your work category and share the key details.
                </p>
              </div>

              <div className="space-y-5 border-t border-slate-100 pt-5">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Work Category <span className="text-rose-600">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {WORK_TYPES.map((type) => {
                      const active = form.workType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => updateField('workType', type)}
                          className={`flex h-10 cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 text-left text-xs font-medium transition-colors sm:text-sm ${
                            active
                              ? 'border-blue-600 bg-blue-50/60 text-blue-700'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{type}</span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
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
                    <label
                      htmlFor="req-custom-type"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Specify Work Category <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="req-custom-type"
                      type="text"
                      value={form.customWorkType}
                      onChange={(e) => updateField('customWorkType', e.target.value)}
                      placeholder="e.g., Case study, presentation content, thesis chapter"
                      className={`mt-1.5 block h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.customWorkType
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                      }`}
                    />
                    {errors.customWorkType && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.customWorkType}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SearchableCombobox
                    id="req-subject"
                    label="Subject"
                    required
                    value={form.subject}
                    onChange={(val) => updateField('subject', val)}
                    options={SUBJECT_OPTIONS}
                    placeholder="Type or select subject..."
                    error={errors.subject}
                  />

                  <SearchableCombobox
                    id="req-course"
                    label="Course / Class"
                    optionalHint="Optional"
                    value={form.course}
                    onChange={(val) => updateField('course', val)}
                    options={COURSE_OPTIONS}
                    placeholder="e.g., B.Tech CSE, MBA, Class 12"
                  />

                  <div className="sm:col-span-2">
                    <label htmlFor="req-topic" className="block text-sm font-medium text-slate-700">
                      Topic / Work Title <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="req-topic"
                      type="text"
                      value={form.topic}
                      onChange={(e) => updateField('topic', e.target.value)}
                      placeholder="Enter your topic or assignment title"
                      className={`mt-1.5 block h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.topic
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                      }`}
                    />
                    {errors.topic && (
                      <p className="mt-1 text-xs font-medium text-rose-600">{errors.topic}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="req-pages" className="block text-sm font-medium text-slate-700">
                      Number of Pages <span className="text-rose-600">*</span>
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id="req-pages"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={2000}
                        value={form.numberOfPages}
                        onChange={(e) => updateField('numberOfPages', e.target.value)}
                        className={`block h-10 w-24 rounded-lg border bg-white px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                          errors.numberOfPages
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                            : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                        }`}
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {PAGE_PRESETS.slice(0, 5).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => updateField('numberOfPages', preset)}
                            className={`h-8 cursor-pointer rounded-md border px-2.5 text-xs font-medium transition-colors ${
                              Number(form.numberOfPages) === preset
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {preset}p
                          </button>
                        ))}
                      </div>
                    </div>
                    {errors.numberOfPages && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.numberOfPages}
                      </p>
                    )}
                  </div>

                  {fieldConfig.showExperiments && (
                    <div>
                      <label
                        htmlFor="req-experiments"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Number of Experiments{' '}
                        <span className="text-xs font-normal text-slate-400">(Optional)</span>
                      </label>
                      <input
                        id="req-experiments"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={200}
                        value={form.numberOfExperiments}
                        onChange={(e) => updateField('numberOfExperiments', e.target.value)}
                        placeholder="e.g., 10"
                        className="mt-1.5 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                      />
                      {errors.numberOfExperiments && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {errors.numberOfExperiments}
                        </p>
                      )}
                    </div>
                  )}

                  {fieldConfig.showNotebookType && (
                    <SearchableCombobox
                      id="req-notebook-type"
                      label="Notebook Type"
                      optionalHint="Optional"
                      value={form.notebookType}
                      onChange={(val) => updateField('notebookType', val)}
                      options={NOTEBOOK_TYPE_OPTIONS}
                      placeholder="Ruled, Unruled, Interleaf..."
                    />
                  )}
                </div>
              </div>
            </section>
          )}

          {/* STEP 3 – REQUIREMENTS & ATTACHMENTS */}
          {step === 3 && (
            <section aria-labelledby="step-3-heading" className="space-y-6">
              <div>
                <h2 id="step-3-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Requirements &amp; Attachments
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Please provide any reference material or special instructions to help us
                  understand your requirements.
                </p>
              </div>

              <div className="space-y-5 border-t border-slate-100 pt-5">
                <div className="space-y-2">
                  <label
                    htmlFor="req-description"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Work Description / Instructions <span className="text-rose-600">*</span>
                  </label>

                  <div className="flex flex-wrap gap-1.5">
                    {DESCRIPTION_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => appendDescriptionTemplate(tpl.text)}
                        className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700"
                      >
                        + {tpl.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    id="req-description"
                    rows={4}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Describe topics, syllabus guidelines, or formatting requirements..."
                    className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      errors.description
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                        : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                    }`}
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className="block text-sm font-medium text-slate-700">Writing Type</span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {['Typed', 'Handwritten'].map((format) => {
                        const active = form.workFormat === format;
                        return (
                          <button
                            key={format}
                            type="button"
                            onClick={() => updateField('workFormat', format)}
                            className={`h-10 cursor-pointer rounded-lg border px-3 text-sm font-medium transition-colors ${
                              active
                                ? 'border-blue-600 bg-blue-50/60 text-blue-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {format}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-slate-700">Language</span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {['English', 'Hindi', 'Other'].map((lang) => {
                        const active = languageChoice === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setLanguageChoice(lang)}
                            className={`h-10 cursor-pointer rounded-lg border px-3 text-sm font-medium transition-colors ${
                              active
                                ? 'border-blue-600 bg-blue-50/60 text-blue-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                    {languageChoice === 'Other' && (
                      <div className="mt-2">
                        <input
                          id="req-custom-language"
                          type="text"
                          value={form.customLanguage}
                          onChange={(e) => updateField('customLanguage', e.target.value)}
                          placeholder="Specify language (e.g., Bilingual, Urdu)"
                          className={`block h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                            errors.customLanguage
                              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                              : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                          }`}
                        />
                        {errors.customLanguage && (
                          <p className="mt-1 text-xs font-medium text-rose-600">
                            {errors.customLanguage}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="req-date" className="block text-sm font-medium text-slate-700">
                      Preferred Completion Date <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="req-date"
                      type="date"
                      min={minDate}
                      value={form.preferredCompletionDate}
                      onChange={(e) => updateField('preferredCompletionDate', e.target.value)}
                      className={`mt-1.5 block h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.preferredCompletionDate
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
                      }`}
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {DEADLINE_QUICK_DAYS.slice(0, 4).map((opt) => {
                        const iso = getDateIsoOffset(opt.days);
                        const active = form.preferredCompletionDate === iso;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => updateField('preferredCompletionDate', iso)}
                            className={`h-7 cursor-pointer rounded-md border px-2 text-xs font-medium transition-colors ${
                              active
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    {errors.preferredCompletionDate && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.preferredCompletionDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="req-plan" className="block text-sm font-medium text-slate-700">
                      Pricing Plan{' '}
                      <span className="text-xs font-normal text-slate-400">(Estimated)</span>
                    </label>
                    <select
                      id="req-plan"
                      value={form.pricingPlan}
                      onChange={(e) => updateField('pricingPlan', e.target.value)}
                      className="mt-1.5 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    >
                      {pricingOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {form.pricingPlan === 'Not Sure'
                        ? 'Admin will recommend the best plan.'
                        : `Est. ${formatINR(quote.total)} (${form.numberOfPages} pages × ₹${quote.plan.pricePerPage}/page)`}
                    </p>
                  </div>
                </div>

                {/* Compact File Picker */}
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-700">
                      Reference Attachments{' '}
                      <span className="text-xs font-normal text-slate-400">(Optional)</span>
                    </span>
                    <span className="text-xs text-slate-400">
                      PDF, DOC, DOCX, JPG, PNG · Max 10 MB ({attachments.length}/{MAX_FILES})
                    </span>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-4 py-3 text-sm transition-colors hover:border-blue-400 hover:bg-blue-50/30">
                    <span className="flex items-center gap-2.5 text-xs font-medium text-slate-600 sm:text-sm">
                      <UploadCloud className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>Upload question sheets, syllabus, or images</span>
                    </span>
                    <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                      Browse
                    </span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  {attachments.length > 0 && (
                    <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                      {attachments.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate font-medium text-slate-800">{file.name}</span>
                            <span className="shrink-0 text-slate-400">
                              ({formatFileSize(file.size)})
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-2 py-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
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
              </div>
            </section>
          )}

          {/* STEP 4 – REVIEW, OTP VERIFICATION & SUBMIT */}
          {step === 4 && (
            <section aria-labelledby="step-4-heading" className="space-y-6">
              <div>
                <h2 id="step-4-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Review &amp; verify your phone
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Check your details below and verify your mobile number to submit.
                </p>
              </div>

              {/* Clean Structured Summary */}
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/40">
                {/* 1. Contact Information */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Contact Information
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-slate-500">Name</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{form.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Mobile Number</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {normalizedPhone || form.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">WhatsApp Number</dt>
                      <dd className="mt-0.5 font-medium text-slate-700">{resolvedWhatsapp}</dd>
                    </div>
                  </dl>
                </div>

                {/* 2. Work Details */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Work Details
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-slate-500">Work Category</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {form.workType === 'Other' && form.customWorkType
                          ? `Other (${form.customWorkType})`
                          : form.workType}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Subject</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{form.subject}</dd>
                    </div>
                    {form.course.trim() && (
                      <div>
                        <dt className="text-xs text-slate-500">Course / Class</dt>
                        <dd className="mt-0.5 font-medium text-slate-700">{form.course}</dd>
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-slate-500">Topic / Work Title</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{form.topic}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">
                        Pages{' '}
                        {fieldConfig.showExperiments && form.numberOfExperiments
                          ? '/ Experiments'
                          : ''}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {form.numberOfPages} pages (~{quote.wordCount.toLocaleString()} words)
                        {fieldConfig.showExperiments && form.numberOfExperiments
                          ? ` · ${form.numberOfExperiments} experiments`
                          : ''}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* 3. Requirements */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Requirements
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {form.description}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-3 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-slate-500">Writing Type</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{form.workFormat}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Language</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{resolvedLanguage}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Completion Date</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {formatDate(form.preferredCompletionDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Estimate ({form.pricingPlan})</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {form.pricingPlan === 'Not Sure' ? 'Admin suggests' : formatINR(quote.total)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-2.5 text-xs text-slate-600">
                    <span className="text-slate-500">Attachments:</span>{' '}
                    <span className="font-medium text-slate-800">
                      {attachments.length > 0
                        ? attachments
                            .map((f) => `${f.name} (${formatFileSize(f.size)})`)
                            .join(', ')
                        : 'None'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Phone Verification Block (Only at Step 4) */}
              <div
                className={`rounded-lg border p-4 sm:p-5 ${
                  isCurrentPhoneVerified
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      {isCurrentPhoneVerified && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      <h3 className="text-sm font-semibold text-slate-900">
                        {isCurrentPhoneVerified
                          ? `Phone number verified (${otpVerifiedPhone})`
                          : 'Mobile OTP Verification'}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {isCurrentPhoneVerified
                        ? 'Verification complete. You can now submit your work request.'
                        : `Send a 6-digit verification code to ${normalizedPhone || form.phone}.`}
                    </p>
                  </div>

                  {!isCurrentPhoneVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpSending || resendCooldown > 0 || !normalizedPhone}
                      className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {otpSending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : resendCooldown > 0 ? (
                        `Resend OTP (${resendCooldown}s)`
                      ) : otpSent ? (
                        'Resend OTP'
                      ) : (
                        'Send OTP'
                      )}
                    </button>
                  )}
                </div>

                {otpSent && !isCurrentPhoneVerified && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    {demoOtpBanner && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                        <span>
                          Demo Verification Code:{' '}
                          <strong className="font-mono font-semibold text-slate-900">
                            {demoOtpBanner}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setOtpInput(demoOtpBanner)}
                          className="cursor-pointer rounded border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Fill code
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <input
                        id="req-otp-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                          setOtpInput(digits);
                          if (errors.otp) {
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.otp;
                              return next;
                            });
                          }
                        }}
                        placeholder="Enter 6-digit OTP"
                        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm font-semibold tracking-[0.22em] text-slate-900 placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 sm:w-48"
                      />

                      <button
                        type="button"
                        onClick={handleVerifyPhoneNumber}
                        disabled={otpVerifying || otpInput.trim().length !== 6}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-blue-600 bg-blue-50 px-4 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100/70 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
                      >
                        {otpVerifying && <Loader2 className="h-4 w-4 animate-spin" />}
                        Verify Phone Number
                      </button>
                    </div>
                  </div>
                )}

                {errors.otp && (
                  <p className="mt-2 text-xs font-medium text-rose-600">{errors.otp}</p>
                )}
              </div>
            </section>
          )}

          {/* Consistent Navigation Controls Across All Steps */}
          <div className="mt-7 border-t border-slate-100 pt-5">
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={submitting}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
                >
                  Back
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  disabled={!isCurrentPhoneVerified || submitting}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Verify &amp; Submit Work Request
                </button>
              )}
            </div>

            {step === 4 && !isCurrentPhoneVerified && (
              <p className="mt-2.5 text-center text-xs text-slate-500 sm:text-right">
                Verify your phone number above to submit your request.
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
