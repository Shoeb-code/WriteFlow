import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Check, FileUp, IndianRupee, Paperclip, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { pricingService } from '../../services/pricingService';
import Button from '../common/Button';
import Input from '../common/Input';
import {
  calculateQuote,
  formatINR,
  normalizePricingPlans,
  PRICING_PLANS,
  WORDS_PER_PAGE,
  WRITING_CATEGORIES,
} from '../../utils/constants';
import { formatFileSize } from '../../utils/formatDate';

export default function RequestForm({ onSubmit, isSubmitting = false, initialQuote = null }) {
  const { user } = useAuth();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [livePlans, setLivePlans] = useState(PRICING_PLANS);
  const [liveTimeline, setLiveTimeline] = useState(null);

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
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const minDate = new Date().toISOString().split('T')[0];

  const defaultPages = initialQuote?.pages || 4;
  const defaultWords = initialQuote?.wordCount || defaultPages * WORDS_PER_PAGE;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      category: initialQuote?.category || 'Blog Writing',
      pricingPlan: initialQuote?.pricingPlan || 'Standard',
      pages: defaultPages,
      wordCount: defaultWords,
      preferredDeliveryDate: initialQuote?.preferredDeliveryDate || '',
      description: '',
      additionalInstructions: '',
    },
  });

  const watchedPlan = watch('pricingPlan');
  const watchedPages = watch('pages');
  const watchedCategory = watch('category');
  const watchedDate = watch('preferredDeliveryDate');

  const liveQuote = calculateQuote({
    pricingPlan: watchedPlan,
    pages: watchedPages,
    plans: livePlans,
    timeline: liveTimeline,
  });

  const handlePagesChange = (e) => {
    const raw = parseInt(e.target.value, 10);
    const nextPages = Number.isNaN(raw) ? 1 : Math.max(1, Math.min(2000, raw));
    setValue('pages', nextPages, { shouldValidate: true });
    setValue('wordCount', nextPages * WORDS_PER_PAGE, { shouldValidate: true });
  };

  const handleWordCountChange = (e) => {
    const raw = parseInt(e.target.value, 10);
    const nextWords = Number.isNaN(raw) ? 50 : Math.max(50, Math.min(500000, raw));
    setValue('wordCount', nextWords, { shouldValidate: true });
    setValue('pages', Math.max(1, Math.ceil(nextWords / WORDS_PER_PAGE)), { shouldValidate: true });
  };

  const handleFileChange = (e) => {
    const incoming = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...incoming].slice(0, 5));
    e.target.value = '';
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const submitForm = async (values) => {
    const formData = new FormData();
    if (user?.name) formData.append('name', user.name);
    if (user?.phone) formData.append('phone', user.phone);
    formData.append('title', values.title);
    formData.append('topic', values.title);
    formData.append('workType', values.category);
    formData.append('category', values.category);
    formData.append('pricingPlan', values.pricingPlan);
    formData.append('numberOfPages', String(values.pages));
    formData.append('pages', String(values.pages));
    formData.append('wordCount', String(values.wordCount));
    formData.append('preferredCompletionDate', values.preferredDeliveryDate);
    formData.append('preferredDeliveryDate', values.preferredDeliveryDate);
    formData.append('description', values.description);
    formData.append('additionalInstructions', values.additionalInstructions || '');

    selectedFiles.forEach((file) => {
      formData.append('attachments', file);
    });

    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-6">
      {/* Pricing Plan Selector */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Select Pricing Plan <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {livePlans.map((plan) => {
            const active = watchedPlan === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setValue('pricingPlan', plan.id, { shouldValidate: true })}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{plan.name}</span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{plan.turnaroundLabel}</p>
                <p className="mt-2 text-base font-bold text-slate-900">
                  ₹{plan.pricePerPage}
                  <span className="text-xs font-normal text-slate-500"> / page</span>
                </p>
              </button>
            );
          })}
        </div>
        <input type="hidden" {...register('pricingPlan', { required: true })} />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <Input
            label="Request Title"
            placeholder="e.g., B2B SaaS Product Launch Whitepaper"
            required
            error={errors.title?.message}
            {...register('title', {
              required: 'Request title is required',
              minLength: { value: 3, message: 'Title must be at least 3 characters' },
              maxLength: { value: 200, message: 'Title cannot exceed 200 characters' },
            })}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="category" className="block text-sm font-medium text-slate-700">
            Writing Category <span className="text-rose-500">*</span>
          </label>
          <select
            id="category"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            {...register('category', { required: 'Please select a category' })}
          >
            {WRITING_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-xs font-medium text-rose-600">{errors.category.message}</p>
          )}
        </div>

        <Input
          label="Preferred Delivery Date"
          type="date"
          min={minDate}
          required
          hint={liveQuote.urgencyLabel}
          error={errors.preferredDeliveryDate?.message}
          {...register('preferredDeliveryDate', {
            required: 'Preferred delivery date is required',
          })}
        />

        <Input
          label="Number of Pages"
          type="number"
          min={1}
          max={2000}
          required
          hint={`${WORDS_PER_PAGE} words per page`}
          error={errors.pages?.message}
          {...register('pages', {
            required: 'Page count is required',
            min: { value: 1, message: 'At least 1 page required' },
            max: { value: 2000, message: 'Pages cannot exceed 2,000' },
            onChange: handlePagesChange,
          })}
        />

        <Input
          label="Target Word Count"
          type="number"
          min={50}
          max={500000}
          required
          hint="Synced with pages (editable)"
          error={errors.wordCount?.message}
          {...register('wordCount', {
            required: 'Word count is required',
            min: { value: 50, message: 'Word count must be at least 50' },
            max: { value: 500000, message: 'Word count cannot exceed 500,000' },
            onChange: handleWordCountChange,
          })}
        />
      </div>

      {/* Live Price Estimate Strip */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <IndianRupee className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Estimated Quote · {liveQuote.plan.name} Plan (₹{liveQuote.plan.pricePerPage}/page)
            </p>
            <p className="text-xs text-slate-600">
              {liveQuote.pages} page{liveQuote.pages === 1 ? '' : 's'} × ₹
              {liveQuote.plan.pricePerPage}/page ({watchedCategory}) · {liveQuote.urgencyLabel}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-2xl font-bold text-slate-900">{formatINR(liveQuote.total)}</span>
          <p className="text-[11px] text-slate-500">INR · Confirmed upon editorial review</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">
          Detailed Description <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="description"
          rows={5}
          placeholder="Describe your topic, target audience, tone, key points, SEO keywords, or formatting expectations..."
          className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            errors.description
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-blue-500 focus:ring-blue-100'
          }`}
          {...register('description', {
            required: 'Detailed description is required',
            minLength: { value: 10, message: 'Please provide at least 10 characters' },
          })}
        />
        {errors.description && (
          <p className="text-xs font-medium text-rose-600">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="additionalInstructions" className="block text-sm font-medium text-slate-700">
          Additional Instructions (Optional)
        </label>
        <textarea
          id="additionalInstructions"
          rows={3}
          placeholder="Citation style, brand voice guidelines, links to avoid, or special notes..."
          className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          {...register('additionalInstructions')}
        />
      </div>

      {/* Reference File Upload */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Reference Files / Attachments (Optional, up to 5 files, max 10 MB each)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-6 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/40">
          <FileUp className="mb-2 h-7 w-7 text-blue-600" />
          <p className="text-sm font-medium text-slate-700">
            Click to attach briefs, outlines, or samples
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supported: PDF, DOC, DOCX, TXT, MD, RTF, CSV, XLS, XLSX, PNG, JPG, WEBP
          </p>
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.txt,.md,.rtf,.csv,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
            className="hidden"
          />
        </label>

        {selectedFiles.length > 0 && (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {selectedFiles.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between px-4 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Paperclip className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate text-sm font-medium text-slate-700">{file.name}</span>
                  <span className="shrink-0 text-xs text-slate-400">{formatFileSize(file.size)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Remove ${file.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <Button type="submit" loading={isSubmitting} size="lg">
          Submit Writing Request
        </Button>
      </div>
    </form>
  );
}
