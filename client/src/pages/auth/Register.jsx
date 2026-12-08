import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  IndianRupee,
  KeyRound,
  Loader2,
  Paperclip,
  Phone,
  ShieldCheck,
  Sparkles,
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
  WORK_TYPE_DESCRIPTIONS,
  WORK_TYPE_FIELDS,
  WORK_TYPES,
} from '../../utils/constants';
import {
  BEST_TIME_OPTIONS,
  CONTACT_METHOD_OPTIONS,
  COURSE_OPTIONS,
  DEADLINE_NOTE_PRESETS,
  DEADLINE_QUICK_DAYS,
  DESCRIPTION_TEMPLATES,
  INSTITUTION_OPTIONS,
  LANGUAGE_OPTIONS,
  NOTEBOOK_TYPE_OPTIONS,
  PAGE_PRESETS,
  SEMESTER_OPTIONS,
  SUBJECT_OPTIONS,
} from '../../utils/requestFormPresets';
import { formatDate, formatFileSize } from '../../utils/formatDate';

const STEPS = [
  { id: 1, label: 'Work Details' },
  { id: 2, label: 'Requirements & Files' },
  { id: 3, label: 'Deadline & Pricing' },
  { id: 4, label: 'Phone OTP & Confirm' },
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

const WORK_TYPE_DROPDOWN_OPTIONS = WORK_TYPES.map((type) => ({
  value: type,
  label: type,
  sublabel: WORK_TYPE_DESCRIPTIONS[type],
}));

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

  const [sameAsPhone, setSameAsPhone] = useState(true);

  // Phone OTP verification states (Step 4)
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerifiedPhone, setOtpVerifiedPhone] = useState('');
  const [otpVerificationToken, setOtpVerificationToken] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [demoOtpBanner, setDemoOtpBanner] = useState('');

  const [form, setForm] = useState({
    // Step 1: Work Details
    workType: initialWorkType,
    customWorkType: '',
    topic: '',
    subject: '',
    course: '',
    institution: '',
    semester: '',
    notebookType: '',
    numberOfPages: initialPrefill?.pages || 10,
    numberOfSubjects: '',
    numberOfExperiments: '',
    // Step 2: Requirements & Files
    workFormat: 'Typed',
    language: 'English',
    description: '',
    additionalInstructions: '',
    // Step 3: Deadline & Pricing
    preferredCompletionDate: defaultDeadline,
    deadlineNotes: '',
    pricingPlan: initialPrefill?.pricingPlan || 'Standard',
    // Step 4: Contact, Phone & OTP Confirm
    name: '',
    phone: '',
    whatsappNumber: '',
    preferredContactMethod: 'Call or WhatsApp',
    bestTimeToContact: 'Anytime (9 AM – 9 PM)',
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
  const isCurrentPhoneVerified =
    Boolean(normalizedPhone) &&
    otpVerifiedPhone === normalizedPhone &&
    Boolean(otpVerificationToken);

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

    if (targetStep === 2) {
      if (!form.description.trim() || form.description.trim().length < 10) {
        nextErrors.description =
          'Please provide at least 10 characters or click one of the quick prompt suggestions.';
      }
    }

    if (targetStep === 3) {
      if (!form.preferredCompletionDate) {
        nextErrors.preferredCompletionDate = 'Please choose your preferred completion date.';
      } else if (form.preferredCompletionDate < minDate) {
        nextErrors.preferredCompletionDate = 'Completion date cannot be in the past.';
      }
    }

    if (targetStep === 4) {
      if (!form.name.trim() || form.name.trim().length < 2) {
        nextErrors.name = 'Please enter your full name (at least 2 characters).';
      }
      if (!normalizeIndianPhone(form.phone)) {
        nextErrors.phone = 'Please enter a valid 10-digit Indian mobile number.';
      }
      if (!sameAsPhone && form.whatsappNumber.trim() && !normalizeIndianPhone(form.whatsappNumber)) {
        nextErrors.whatsappNumber = 'Please enter a valid 10-digit Indian WhatsApp number.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSendOtp = async () => {
    const validPhone = normalizeIndianPhone(form.phone);
    if (!validPhone) {
      setErrors((prev) => ({
        ...prev,
        phone: 'Please enter a valid 10-digit Indian mobile number.',
      }));
      return;
    }

    setOtpSending(true);
    try {
      const data = await requestService.sendPhoneOtp(form.phone.trim());
      setOtpSent(true);
      setResendCooldown(data.resendCooldownSeconds || 30);
      if (data.demoOtp) {
        setDemoOtpBanner(data.demoOtp);
      } else {
        setDemoOtpBanner('');
      }
      setErrors((prev) => {
        const next = { ...prev };
        delete next.otp;
        return next;
      });
      toast.success(`Verification OTP sent to ${data.maskedPhone || validPhone}`);
    } catch (error) {
      toast.error(error.message || 'Unable to send OTP. Please try again.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtpOnly = async () => {
    if (!normalizedPhone) {
      setErrors((prev) => ({ ...prev, phone: 'Enter a valid 10-digit mobile number first.' }));
      return null;
    }
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setErrors((prev) => ({ ...prev, otp: 'Please enter the 6-digit OTP code.' }));
      return null;
    }

    setOtpVerifying(true);
    try {
      const res = await requestService.verifyPhoneOtp({
        phone: form.phone.trim(),
        otp: otpInput.trim(),
      });
      setOtpVerifiedPhone(res.phone);
      setOtpVerificationToken(res.otpVerificationToken);
      setErrors((prev) => {
        const next = { ...prev };
        delete next.otp;
        return next;
      });
      toast.success('Phone number verified!');
      return res.otpVerificationToken;
    } catch (error) {
      const msg = error.message || 'Invalid or expired OTP';
      setErrors((prev) => ({ ...prev, otp: msg }));
      toast.error(msg);
      return null;
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleConfirmOrder = async () => {
    // Re-validate steps 1-4
    for (const s of [1, 2, 3, 4]) {
      if (!validateStep(s)) {
        setStep(s);
        toast.error('Please review the highlighted fields before confirming.');
        return;
      }
    }

    let tokenToUse = isCurrentPhoneVerified ? otpVerificationToken : null;

    if (!tokenToUse) {
      if (!otpSent) {
        setErrors((prev) => ({
          ...prev,
          otp: 'Please click "Send OTP" and enter the verification code to confirm your order.',
        }));
        toast.error('Please verify your phone number with OTP first.');
        return;
      }
      tokenToUse = await handleVerifyOtpOnly();
      if (!tokenToUse) return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('phone', form.phone.trim());
      if (!sameAsPhone && form.whatsappNumber.trim()) {
        fd.append('whatsappNumber', form.whatsappNumber.trim());
      }
      fd.append('preferredContactMethod', form.preferredContactMethod.trim() || 'Call or WhatsApp');
      fd.append('bestTimeToContact', form.bestTimeToContact.trim() || 'Anytime');
      fd.append('otpVerificationToken', tokenToUse);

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
      toast.success('Order confirmed! Your work request has been submitted.');
    } catch (error) {
      toast.error(error.message || 'Failed to confirm request. Please try again.');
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
    setOtpSent(false);
    setOtpInput('');
    setOtpVerifiedPhone('');
    setOtpVerificationToken('');
    setDemoOtpBanner('');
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
                Order Verified &amp; Confirmed
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-slate-900">
                Your request has been confirmed!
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
                Our team will review your requirements and contact you on{' '}
                <span className="font-semibold text-slate-900">
                  {savedReq?.clientInfo?.phone || form.phone}
                </span>{' '}
                ({savedReq?.clientInfo?.preferredContactMethod || form.preferredContactMethod} ·{' '}
                {savedReq?.clientInfo?.bestTimeToContact || form.bestTimeToContact}) to confirm the
                final pricing and delivery timeline.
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
            Select or type your details step by step, verify your phone via OTP at the end, and
            confirm your order in seconds.
          </p>
        </div>

        {/* 4-Step Progress Indicator */}
        <nav aria-label="Form progress" className="mt-10">
          <ol className="grid grid-cols-4 gap-2 sm:gap-3">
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
                          ? 'cursor-pointer border-[#CFC5B4] bg-[#F3EFE8] hover:bg-white'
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
            Step {step} of 4: {STEPS[step - 1].label}
          </p>
        </nav>

        {/* Main Wizard Card */}
        <div className="mt-6 rounded-md border border-[#DFD7CA] bg-white p-6 shadow-sm sm:p-10">
          {/* STEP 1: Work Type & Academic / Work Details */}
          {step === 1 && (
            <section aria-labelledby="step-1-heading" className="space-y-6">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-1-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Type of Work &amp; Details
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Tap a quick option or type &amp; select from our smart dropdowns below.
                </p>
              </div>

              {/* Quick Chips + Searchable Type Combobox */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-800">
                  Select Type of Work <span className="text-rose-600">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {WORK_TYPES.map((type) => {
                    const active = form.workType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => updateField('workType', type)}
                        className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#1E3A5F] bg-[#132238] text-white shadow-2xs'
                            : 'border-[#DFD7CA] bg-[#FAF8F5] text-slate-700 hover:border-slate-400 hover:bg-white'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>

                <SearchableCombobox
                  id="req-work-type"
                  label="Or Filter Work Category"
                  value={form.workType}
                  onChange={(val) => {
                    if (WORK_TYPES.includes(val)) {
                      updateField('workType', val);
                    }
                  }}
                  options={WORK_TYPE_DROPDOWN_OPTIONS}
                  allowCustom={false}
                  placeholder="Type to search category..."
                  error={errors.workType}
                  hint={WORK_TYPE_DESCRIPTIONS[form.workType]}
                />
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
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.customWorkType}
                    </p>
                  )}
                </div>
              )}

              {/* Topic & Type-and-Select Comboboxes */}
              <div className="grid grid-cols-1 gap-5 border-t border-[#E6DFD3] pt-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="req-topic" className="block text-sm font-medium text-slate-800">
                    {fieldConfig.topicLabel}{' '}
                    <span className="text-xs font-normal text-slate-400">(Optional)</span>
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
                  <SearchableCombobox
                    id="req-subject"
                    label="Subject Name"
                    optionalHint="Type or Select"
                    value={form.subject}
                    onChange={(val) => updateField('subject', val)}
                    options={SUBJECT_OPTIONS}
                    placeholder="Type subject or choose..."
                  />
                )}

                {fieldConfig.showCourse && (
                  <SearchableCombobox
                    id="req-course"
                    label="Course / Class"
                    optionalHint="Type or Select"
                    value={form.course}
                    onChange={(val) => updateField('course', val)}
                    options={COURSE_OPTIONS}
                    placeholder="e.g., B.Tech CSE, MBA, Class 12..."
                  />
                )}

                {fieldConfig.showInstitution && (
                  <SearchableCombobox
                    id="req-institution"
                    label="College / University / School"
                    optionalHint="Type or Select"
                    value={form.institution}
                    onChange={(val) => updateField('institution', val)}
                    options={INSTITUTION_OPTIONS}
                    placeholder="Type institution or pick preset..."
                  />
                )}

                {fieldConfig.showSemester && (
                  <SearchableCombobox
                    id="req-semester"
                    label="Semester / Year"
                    optionalHint="Type or Select"
                    value={form.semester}
                    onChange={(val) => updateField('semester', val)}
                    options={SEMESTER_OPTIONS}
                    placeholder="e.g., Semester 4 / 2nd Year..."
                  />
                )}

                {fieldConfig.showNotebookType && (
                  <SearchableCombobox
                    id="req-notebook-type"
                    label="Notebook Type"
                    optionalHint="Type or Select"
                    value={form.notebookType}
                    onChange={(val) => updateField('notebookType', val)}
                    options={NOTEBOOK_TYPE_OPTIONS}
                    placeholder="Ruled, Unruled, Interleaf..."
                  />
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
                    className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.numberOfPages
                        ? 'border-rose-400 focus:ring-rose-100'
                        : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                    }`}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PAGE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => updateField('numberOfPages', preset)}
                        className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          Number(form.numberOfPages) === preset
                            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                            : 'border-[#DFD7CA] bg-[#FAF8F5] text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        {preset} pages
                      </button>
                    ))}
                  </div>
                  {errors.numberOfPages && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.numberOfPages}</p>
                  )}
                </div>

                {fieldConfig.showNumberOfSubjects && (
                  <div>
                    <label
                      htmlFor="req-subjects-count"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Number of Subjects{' '}
                      <span className="text-xs font-normal text-slate-400">(Optional)</span>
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
                    <label
                      htmlFor="req-experiments"
                      className="block text-sm font-medium text-slate-800"
                    >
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

          {/* STEP 2: Requirements & Reference Documents */}
          {step === 2 && (
            <section aria-labelledby="step-2-heading" className="space-y-6">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-2-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Work Requirements &amp; Reference Documents
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Pick formatting &amp; language options, use quick instructions, and attach files.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="req-pages-step2" className="block text-sm font-medium text-slate-800">
                    Number of Pages <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-pages-step2"
                    type="number"
                    min={1}
                    max={2000}
                    value={form.numberOfPages}
                    onChange={(e) => updateField('numberOfPages', e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                {fieldConfig.showFormat && (
                  <div>
                    <label htmlFor="req-format" className="block text-sm font-medium text-slate-800">
                      Handwritten or Typed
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

                <SearchableCombobox
                  id="req-language"
                  label="Language Preference"
                  value={form.language}
                  onChange={(val) => updateField('language', val)}
                  options={LANGUAGE_OPTIONS}
                  placeholder="English, Hindi, or type..."
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="req-description" className="block text-sm font-medium text-slate-800">
                    Detailed Description <span className="text-rose-600">*</span>
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7A6A56]">
                    <Sparkles className="h-3 w-3" />
                    Tap to insert quick instructions:
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {DESCRIPTION_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => appendDescriptionTemplate(tpl.text)}
                      className="cursor-pointer rounded-full border border-[#DFD7CA] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-[#1E3A5F] hover:bg-[#F3EFE8] hover:text-[#1E3A5F]"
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
                  placeholder="Describe topics, guidelines, chapters, or tap a quick suggestion chip above..."
                  className={`mt-1 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.description
                      ? 'border-rose-400 focus:ring-rose-100'
                      : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-instructions" className="block text-sm font-medium text-slate-800">
                  Special Instructions <span className="text-xs font-normal text-slate-400">(Optional)</span>
                </label>
                <textarea
                  id="req-instructions"
                  rows={2}
                  value={form.additionalInstructions}
                  onChange={(e) => updateField('additionalInstructions', e.target.value)}
                  placeholder="Font style, citation format, diagrams needed, or teacher guidelines..."
                  className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>

              <div className="space-y-3 border-t border-[#E6DFD3] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-800">
                    Reference Documents <span className="text-xs font-normal text-slate-400">(Optional)</span>
                  </label>
                  <span className="text-xs text-slate-500">
                    PDF, DOC, DOCX, JPG, PNG · Max 10 MB each (up to {MAX_FILES} files)
                  </span>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#C7B8A1] bg-[#FAF8F5] px-6 py-6 text-center transition-colors hover:border-[#1E3A5F] hover:bg-[#F3EFE8]">
                  <UploadCloud className="h-6 w-6 text-[#1E3A5F]" />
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

          {/* STEP 3: Deadline & Pricing Preference */}
          {step === 3 && (
            <section aria-labelledby="step-3-heading" className="space-y-7">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-3-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Preferred Completion Date &amp; Plan
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Choose when you need delivery and select your preferred per-page plan.
                </p>
              </div>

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
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {DEADLINE_QUICK_DAYS.map((opt) => {
                      const iso = getDateIsoOffset(opt.days);
                      const active = form.preferredCompletionDate === iso;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => updateField('preferredCompletionDate', iso)}
                          className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                              : 'border-[#DFD7CA] bg-[#FAF8F5] text-slate-600 hover:border-slate-400'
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

                <SearchableCombobox
                  id="req-deadline-note"
                  label="Additional Deadline Information"
                  optionalHint="Type or Select"
                  value={form.deadlineNotes}
                  onChange={(val) => updateField('deadlineNotes', val)}
                  options={DEADLINE_NOTE_PRESETS}
                  placeholder="e.g., Need morning before 11 AM..."
                />
              </div>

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
                        className={`flex cursor-pointer flex-col items-start rounded-md border p-4 text-left transition-all ${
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
                    Final price confirmed after phone verification · No payment now
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* STEP 4: Review Order, Enter Phone, Verify OTP & Confirm Order */}
          {step === 4 && (
            <section aria-labelledby="step-4-heading" className="space-y-6">
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 id="step-4-heading" className="font-serif text-2xl font-semibold text-slate-900">
                  Review, Verify Phone &amp; Confirm Order
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Enter your contact number, verify via quick 6-digit OTP, and confirm your request.
                </p>
              </div>

              {/* Compact Order Summary Strip */}
              <div className="rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DFD3] pb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A6A56]">
                    Order Summary
                  </h3>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit Work
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit Brief
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="font-semibold text-[#1E3A5F] hover:underline"
                    >
                      Edit Deadline / Plan
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div>
                    <span className="text-slate-500">Work Type</span>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      {form.workType === 'Other' && form.customWorkType
                        ? form.customWorkType
                        : form.workType}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Pages / Format</span>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      {form.numberOfPages}p · {fieldConfig.showFormat ? form.workFormat : form.language}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Target Date</span>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      {formatDate(form.preferredCompletionDate)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Estimated Total</span>
                    <p className="mt-0.5 font-bold text-[#1E3A5F]">
                      {form.pricingPlan === 'Not Sure'
                        ? 'Admin Suggest'
                        : `${form.pricingPlan} · ${formatINR(quote.total)}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Name & Phone Inputs */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="req-name" className="block text-sm font-medium text-slate-800">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    autoComplete="name"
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
                    Phone Number for OTP &amp; Updates <span className="text-rose-600">*</span>
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">
                        +91
                      </span>
                      <input
                        id="req-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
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

                    {!isCurrentPhoneVerified && (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpSending || resendCooldown > 0 || !normalizedPhone}
                        className="shrink-0 cursor-pointer rounded-md bg-[#1E3A5F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#132238] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {otpSending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : resendCooldown > 0 ? (
                          `Resend (${resendCooldown}s)`
                        ) : otpSent ? (
                          'Resend OTP'
                        ) : (
                          'Send OTP'
                        )}
                      </button>
                    )}
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Phone OTP Verification Panel */}
              <div
                className={`rounded-md border p-5 transition-colors ${
                  isCurrentPhoneVerified
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : 'border-[#D8CFC0] bg-[#F3EFE8]/70'
                }`}
              >
                {isCurrentPhoneVerified ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-emerald-900">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-sm font-semibold">
                          Phone Verified ({otpVerifiedPhone})
                        </p>
                        <p className="text-xs text-emerald-700">
                          Click &ldquo;Confirm Order&rdquo; below to submit your work request.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-[#1E3A5F]" />
                      <h3 className="text-sm font-semibold text-slate-900">
                        Phone Number OTP Verification
                      </h3>
                    </div>

                    {!otpSent ? (
                      <p className="text-xs text-slate-600">
                        Enter your 10-digit mobile number above and click{' '}
                        <strong className="text-slate-900">Send OTP</strong> to verify your phone
                        before confirming your order.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {demoOtpBanner && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-950">
                            <span>
                              <strong>Demo Verification Code:</strong>{' '}
                              <span className="font-mono text-sm font-bold tracking-wider">
                                {demoOtpBanner}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setOtpInput(demoOtpBanner)}
                              className="cursor-pointer rounded border border-amber-400 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                            >
                              Auto-fill Code
                            </button>
                          </div>
                        )}

                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                          <input
                            id="req-otp-code"
                            type="text"
                            inputMode="numeric"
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
                            className="w-full rounded-md border border-[#CFC5B4] bg-white px-4 py-2.5 font-mono text-base font-bold tracking-[0.25em] text-slate-900 placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1E3A5F] focus:outline-none sm:w-52"
                          />
                          <button
                            type="button"
                            onClick={handleVerifyOtpOnly}
                            disabled={otpVerifying || otpInput.trim().length !== 6}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#1E3A5F] bg-white px-4 py-2.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#FAF8F5] disabled:opacity-50"
                          >
                            {otpVerifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            Verify OTP
                          </button>
                        </div>
                      </div>
                    )}

                    {errors.otp && (
                      <p className="text-xs font-medium text-rose-600">{errors.otp}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Communication Options */}
              <div className="space-y-4 rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800 sm:text-sm">
                  <input
                    type="checkbox"
                    checked={sameAsPhone}
                    onChange={(e) => {
                      setSameAsPhone(e.target.checked);
                      if (e.target.checked) updateField('whatsappNumber', '');
                    }}
                    className="h-4 w-4 rounded border-[#CFC5B4] text-[#1E3A5F]"
                  />
                  My WhatsApp number is the same as my phone number
                </label>

                {!sameAsPhone && (
                  <div>
                    <label
                      htmlFor="req-whatsapp"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Separate WhatsApp Number
                    </label>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">
                        +91
                      </span>
                      <input
                        id="req-whatsapp"
                        type="tel"
                        inputMode="tel"
                        value={form.whatsappNumber}
                        onChange={(e) => updateField('whatsappNumber', e.target.value)}
                        placeholder="Alternate 10-digit WhatsApp number"
                        className={`block w-full rounded-md border bg-white py-2 pl-11 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          errors.whatsappNumber
                            ? 'border-rose-400 focus:ring-rose-100'
                            : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                        }`}
                      />
                    </div>
                    {errors.whatsappNumber && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.whatsappNumber}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SearchableCombobox
                    id="req-contact-method"
                    label="Preferred Contact Mode"
                    value={form.preferredContactMethod}
                    onChange={(val) => updateField('preferredContactMethod', val)}
                    options={CONTACT_METHOD_OPTIONS}
                    placeholder="Select or type contact preference..."
                  />

                  <SearchableCombobox
                    id="req-best-time"
                    label="Best Time to Reach You"
                    value={form.bestTimeToContact}
                    onChange={(val) => updateField('bestTimeToContact', val)}
                    options={BEST_TIME_OPTIONS}
                    placeholder="Select or type convenient hours..."
                  />
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-3.5 text-xs text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
                <span>
                  No email or password is required. Your verified phone number is kept private and
                  used only to confirm your timeline &amp; pricing.
                </span>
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
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1E3A5F]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  disabled={submitting || otpVerifying}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-slate-900 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A5F] disabled:opacity-60"
                >
                  {(submitting || otpVerifying) && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isCurrentPhoneVerified ? 'Confirm Order' : 'Verify OTP & Confirm Order'}
                </button>
              )}
            </div>

            {step === 4 && (
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500 sm:justify-end">
                <Phone className="h-3.5 w-3.5 text-[#1E3A5F]" />
                After confirming your order, our team will contact you on your verified phone
                number.
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
