import { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Loader2, ShieldCheck, Star } from 'lucide-react';
import Modal from '../common/Modal';
import { reviewService } from '../../services/reviewService';
import { normalizeIndianPhone, WORK_TYPES } from '../../utils/constants';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const MAX_COMMENT_LENGTH = 500;

export default function WriteReviewModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    clientName: '',
    phoneNumber: '',
    workCategory: 'Assignment',
    rating: 5,
    title: '',
    comment: '',
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const activeRating = hoverRating || form.rating;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const resetForm = () => {
    setForm({
      clientName: '',
      phoneNumber: '',
      workCategory: 'Assignment',
      rating: 5,
      title: '',
      comment: '',
    });
    setHoverRating(0);
    setErrors({});
  };

  const handleClose = () => {
    setSubmitted(false);
    setErrors({});
    onClose();
  };

  const validate = () => {
    const next = {};
    if (!form.clientName.trim() || form.clientName.trim().length < 2) {
      next.clientName = 'Please enter your full name (at least 2 characters).';
    }
    if (!normalizeIndianPhone(form.phoneNumber)) {
      next.phoneNumber = 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (!form.rating || form.rating < 1 || form.rating > 5) {
      next.rating = 'Please select a star rating between 1 and 5.';
    }
    if (!form.title.trim() || form.title.trim().length < 3) {
      next.title = 'Please enter a short review title (at least 3 characters).';
    }
    if (!form.comment.trim() || form.comment.trim().length < 10) {
      next.comment = 'Please write at least 10 characters about your experience.';
    } else if (form.comment.trim().length > MAX_COMMENT_LENGTH) {
      next.comment = `Review cannot exceed ${MAX_COMMENT_LENGTH} characters.`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await reviewService.submitReview({
        clientName: form.clientName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        workCategory: form.workCategory,
        rating: form.rating,
        title: form.title.trim(),
        comment: form.comment.trim(),
      });
      resetForm();
      setSubmitted(true);
      toast.success('Review submitted and awaiting admin approval.');
    } catch (error) {
      toast.error(error.message || 'Unable to submit review right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Write a Review"
      description="Share your feedback about your WriteFlow experience. Approved reviews appear publicly; phone numbers stay private."
      size="lg"
    >
      {submitted ? (
        <div className="space-y-5 py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <h4 className="font-serif text-xl font-semibold text-slate-900">
              Thank You for Your Feedback!
            </h4>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Your review has been saved and is currently{' '}
              <span className="font-semibold text-slate-900">awaiting admin approval</span>. It
              will be published once reviewed by our team.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="rounded-md border border-[#CFC5B4] bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-[#FAF8F5]"
            >
              Submit Another Review
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-[#1E3A5F]"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Client Information */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rev-name" className="block text-sm font-medium text-slate-800">
                Full Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="rev-name"
                type="text"
                value={form.clientName}
                onChange={(e) => updateField('clientName', e.target.value)}
                placeholder="Your full name"
                className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.clientName
                    ? 'border-rose-400 focus:ring-rose-100'
                    : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                }`}
              />
              {errors.clientName && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.clientName}</p>
              )}
            </div>

            <div>
              <label htmlFor="rev-phone" className="block text-sm font-medium text-slate-800">
                Phone Number <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">
                  +91
                </span>
                <input
                  id="rev-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phoneNumber}
                  onChange={(e) => updateField('phoneNumber', e.target.value)}
                  placeholder="9876543210"
                  className={`block w-full rounded-md border bg-white py-2.5 pl-11 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.phoneNumber
                      ? 'border-rose-400 focus:ring-rose-100'
                      : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
                  }`}
                />
              </div>
              {errors.phoneNumber && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.phoneNumber}</p>
              )}
            </div>
          </div>

          {/* Work Category & Interactive 5-Star Rating */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rev-category" className="block text-sm font-medium text-slate-800">
                Work Category
              </label>
              <select
                id="rev-category"
                value={form.workCategory}
                onChange={(e) => updateField('workCategory', e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
              >
                {WORK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800">
                Star Rating <span className="text-rose-600">*</span>
              </span>
              <div className="mt-2 flex items-center gap-3">
                <div
                  className="inline-flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const active = starValue <= activeRating;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onMouseEnter={() => setHoverRating(starValue)}
                        onClick={() => updateField('rating', starValue)}
                        aria-label={`Rate ${starValue} out of 5 (${RATING_LABELS[starValue]})`}
                        className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                      >
                        <Star
                          className={`h-7 w-7 ${
                            active
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-100 text-slate-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-sm font-semibold text-slate-800">
                  {RATING_LABELS[activeRating]}
                </span>
              </div>
              {errors.rating && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.rating}</p>
              )}
            </div>
          </div>

          {/* Review Title */}
          <div>
            <label htmlFor="rev-title" className="block text-sm font-medium text-slate-800">
              Review Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="rev-title"
              type="text"
              maxLength={120}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Summarize your experience in a short headline"
              className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-400 focus:ring-rose-100'
                  : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>
            )}
          </div>

          {/* Written Review with Live Character Counter */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="rev-comment" className="block text-sm font-medium text-slate-800">
                Written Review <span className="text-rose-600">*</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  form.comment.length > MAX_COMMENT_LENGTH ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                {form.comment.length} / {MAX_COMMENT_LENGTH}
              </span>
            </div>
            <textarea
              id="rev-comment"
              rows={4}
              maxLength={MAX_COMMENT_LENGTH}
              value={form.comment}
              onChange={(e) => updateField('comment', e.target.value)}
              placeholder="Share details about the communication, structure, and overall experience..."
              className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.comment
                  ? 'border-rose-400 focus:ring-rose-100'
                  : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
              }`}
            />
            {errors.comment && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.comment}</p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-md border border-[#E6DFD3] bg-[#FAF8F5] p-3 text-xs text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
            <span>
              Your phone number is never published publicly. Submitted reviews appear only after
              admin moderation.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md border border-[#CFC5B4] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3A5F] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Review
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
