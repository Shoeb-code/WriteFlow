import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Modal from '../../common/Modal';
import Button from '../../common/Button';
import Input from '../../common/Input';

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const EMPTY_FORM = {
  name: '',
  slug: '',
  pricePerPage: '',
  shortDescription: '',
  description: '',
  turnaroundLabel: 'Delivery confirmed by admin',
  ctaLabel: '',
  badge: '',
  isPopular: false,
  isActive: true,
  features: ['Standard formatting', 'Direct admin communication'],
  comparison: {
    enhancedStructuring: 'Included',
    priorityReview: false,
    dedicatedCoordination: false,
  },
};

export default function PlanEditorModal({ isOpen, onClose, initialPlan, onSave, saving = false }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [newFeature, setNewFeature] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialPlan) {
      setForm({
        name: initialPlan.name || '',
        slug: initialPlan.slug || '',
        pricePerPage: String(initialPlan.pricePerPage ?? ''),
        shortDescription: initialPlan.shortDescription || '',
        description: initialPlan.description || '',
        turnaroundLabel: initialPlan.turnaroundLabel || 'Delivery confirmed by admin',
        ctaLabel: initialPlan.ctaLabel || '',
        badge: initialPlan.badge || '',
        isPopular: Boolean(initialPlan.isPopular),
        isActive: initialPlan.isActive !== false,
        features: Array.isArray(initialPlan.features) ? [...initialPlan.features] : [],
        comparison: {
          enhancedStructuring: initialPlan.comparison?.enhancedStructuring || 'Included',
          priorityReview: Boolean(initialPlan.comparison?.priorityReview),
          dedicatedCoordination: Boolean(initialPlan.comparison?.dedicatedCoordination),
        },
      });
      setSlugTouched(true);
    } else {
      setForm(EMPTY_FORM);
      setSlugTouched(false);
    }
    setNewFeature('');
    setError('');
  }, [isOpen, initialPlan]);

  const handleNameChange = (value) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
      ctaLabel: prev.ctaLabel || (value ? `Choose ${value}` : ''),
    }));
  };

  const addFeature = () => {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, features: [...prev.features, trimmed] }));
    setNewFeature('');
  };

  const updateFeature = (idx, value) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.map((item, i) => (i === idx ? value : item)),
    }));
  };

  const removeFeature = (idx) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  };

  const moveFeature = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= form.features.length) return;
    setForm((prev) => {
      const next = [...prev.features];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, features: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Plan name must be at least 2 characters.');
      return;
    }
    const price = Number(form.pricePerPage);
    if (form.pricePerPage === '' || Number.isNaN(price) || price < 0) {
      setError('Please enter a valid non-negative price per page.');
      return;
    }
    const cleanedFeatures = form.features.map((f) => f.trim()).filter(Boolean);
    if (cleanedFeatures.length === 0) {
      setError('Add at least one included feature for this plan.');
      return;
    }

    onSave({
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      pricePerPage: price,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      turnaroundLabel: form.turnaroundLabel.trim() || 'Delivery confirmed by admin',
      ctaLabel: form.ctaLabel.trim() || `Choose ${form.name.trim()}`,
      badge: form.badge.trim() || (form.isPopular ? 'Popular choice' : null),
      isPopular: form.isPopular,
      isActive: form.isActive,
      features: cleanedFeatures,
      comparison: form.comparison,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialPlan ? `Edit Plan: ${initialPlan.name}` : 'Add New Pricing Plan'}
      description="Changes save immediately to your draft. Publish when ready to go live."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Plan Name"
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g. Standard"
            required
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
            }}
            placeholder="e.g. standard"
            required
          />
          <Input
            label="Price / Page (₹)"
            type="number"
            min="0"
            step="1"
            value={form.pricePerPage}
            onChange={(e) => setForm((prev) => ({ ...prev, pricePerPage: e.target.value }))}
            placeholder="12"
            required
          />
        </div>

        <Input
          label="Short Description"
          value={form.shortDescription}
          onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
          placeholder="Concise one-line tagline shown on cards and calculator"
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Detailed Description
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Optional detailed explanation of scope..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Turnaround Label"
            value={form.turnaroundLabel}
            onChange={(e) => setForm((prev) => ({ ...prev, turnaroundLabel: e.target.value }))}
          />
          <Input
            label="CTA Button Label"
            value={form.ctaLabel}
            onChange={(e) => setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))}
            placeholder="Choose Standard"
          />
          <Input
            label="Badge Text (Optional)"
            value={form.badge}
            onChange={(e) => setForm((prev) => ({ ...prev, badge: e.target.value }))}
            placeholder="Popular choice"
          />
        </div>

        {/* Comparison Attributes */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Comparison Table Indicators
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Enhanced Structuring
              </label>
              <select
                value={form.comparison.enhancedStructuring}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    comparison: { ...prev.comparison, enhancedStructuring: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="Included">Included</option>
                <option value="Optional">Optional</option>
                <option value="Not Included">Not Included</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2 pt-4 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.comparison.priorityReview}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    comparison: { ...prev.comparison, priorityReview: e.target.checked },
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Priority Review
            </label>
            <label className="flex cursor-pointer items-center gap-2 pt-4 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.comparison.dedicatedCoordination}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    comparison: { ...prev.comparison, dedicatedCoordination: e.target.checked },
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Dedicated Coordination
            </label>
          </div>
        </div>

        {/* Features List */}
        <div className="space-y-2.5">
          <label className="block text-sm font-medium text-slate-700">
            Included Features ({form.features.length})
          </label>
          <div className="space-y-2">
            {form.features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={feat}
                  onChange={(e) => updateFeature(idx, e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => moveFeature(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Move feature up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveFeature(idx, 1)}
                  disabled={idx === form.features.length - 1}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Move feature down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeFeature(idx)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  aria-label="Remove feature"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addFeature();
                }
              }}
              placeholder="Add another included feature..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            <Button variant="secondary" size="sm" onClick={addFeature}>
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>
        </div>

        {/* Status Switches */}
        <div className="flex flex-wrap items-center gap-6 border-t border-slate-100 pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Plan Active (visible publicly once published)
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isPopular}
              onChange={(e) => setForm((prev) => ({ ...prev, isPopular: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Highlight as Popular Plan
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={saving}>
            {initialPlan ? 'Save Plan to Draft' : 'Create Plan in Draft'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
