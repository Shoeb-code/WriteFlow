import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Button from '../../common/Button';

export default function FaqEditor({ faqs = [], onChange, onSaveDraft, saving = false }) {
  const handleField = (idx, field, value) => {
    onChange(faqs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  const addFaq = () => {
    onChange([
      ...faqs,
      {
        id: `faq-${Date.now().toString(36)}`,
        question: 'New Pricing Question?',
        answer: 'Provide a clear, client-friendly explanation here.',
        isActive: true,
        displayOrder: faqs.length,
      },
    ]);
  };

  const removeFaq = (idx) => {
    onChange(faqs.filter((_, i) => i !== idx));
  };

  const moveFaq = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= faqs.length) return;
    const next = [...faqs];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next.map((f, i) => ({ ...f, displayOrder: i })));
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-slate-900">Pricing FAQs</h3>
          <p className="text-xs text-slate-500">
            Add, reorder, enable/disable, or edit questions displayed in the `/pricing` FAQ section.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={addFaq}>
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </Button>
          <Button size="sm" onClick={onSaveDraft} loading={saving}>
            Save FAQs Draft
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div
            key={faq.id || idx}
            className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                  #{idx + 1}
                </span>
                <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={faq.isActive !== false}
                    onChange={(e) => handleField(idx, 'isActive', e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                  />
                  Visible
                </label>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveFaq(idx, -1)}
                  disabled={idx === 0}
                  className="rounded border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Move FAQ up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveFaq(idx, 1)}
                  disabled={idx === faqs.length - 1}
                  className="rounded border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Move FAQ down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  className="rounded border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                  aria-label="Delete FAQ"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={faq.question}
              onChange={(e) => handleField(idx, 'question', e.target.value)}
              placeholder="FAQ Question"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900"
            />
            <textarea
              rows={2}
              value={faq.answer}
              onChange={(e) => handleField(idx, 'answer', e.target.value)}
              placeholder="FAQ Answer"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs leading-relaxed text-slate-700"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
