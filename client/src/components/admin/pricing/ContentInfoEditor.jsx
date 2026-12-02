import { Plus, Trash2 } from 'lucide-react';
import Button from '../../common/Button';
import Input from '../../common/Input';

export default function ContentInfoEditor({
  hero,
  pricingInformation,
  onChangeHero,
  onChangeInfo,
  onSaveDraft,
  saving = false,
}) {
  const safeHero = hero || {};
  const safeInfo = pricingInformation || {};
  const trustPoints = Array.isArray(safeHero.trustPoints) ? safeHero.trustPoints : [];
  const guidelineCards = Array.isArray(safeInfo.guidelineCards) ? safeInfo.guidelineCards : [];

  const updateTrustPoint = (idx, label) => {
    onChangeHero({
      ...safeHero,
      trustPoints: trustPoints.map((tp, i) => (i === idx ? { ...tp, label } : tp)),
    });
  };

  const addTrustPoint = () => {
    if (trustPoints.length >= 6) return;
    onChangeHero({
      ...safeHero,
      trustPoints: [...trustPoints, { label: 'New Trust Point' }],
    });
  };

  const removeTrustPoint = (idx) => {
    onChangeHero({
      ...safeHero,
      trustPoints: trustPoints.filter((_, i) => i !== idx),
    });
  };

  const updateCard = (idx, field, value) => {
    onChangeInfo({
      ...safeInfo,
      guidelineCards: guidelineCards.map((c, i) => (i === idx ? { ...c, [field]: value } : c)),
    });
  };

  const addCard = () => {
    onChangeInfo({
      ...safeInfo,
      guidelineCards: [
        ...guidelineCards,
        {
          id: `info-${Date.now().toString(36)}`,
          title: 'New Guideline',
          description: 'Describe important order or billing information for clients.',
        },
      ],
    });
  };

  const removeCard = (idx) => {
    onChangeInfo({
      ...safeInfo,
      guidelineCards: guidelineCards.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      {/* Hero Editor */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">Pricing Hero Section</h3>
            <p className="text-xs text-slate-500">
              Controls the top headline, intro copy, sample estimate page count, and trust highlights
              on `/pricing`.
            </p>
          </div>
          <Button size="sm" onClick={onSaveDraft} loading={saving}>
            Save Content Draft
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Eyebrow Label"
            value={safeHero.eyebrow || ''}
            onChange={(e) => onChangeHero({ ...safeHero, eyebrow: e.target.value })}
          />
          <Input
            label="Sample Comparison Page Count"
            type="number"
            min="1"
            max="500"
            value={safeHero.samplePagesCount ?? 10}
            onChange={(e) =>
              onChangeHero({ ...safeHero, samplePagesCount: Number(e.target.value) || 10 })
            }
          />
        </div>

        <Input
          label="Hero Headline"
          value={safeHero.headline || ''}
          onChange={(e) => onChangeHero({ ...safeHero, headline: e.target.value })}
          required
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Hero Description</label>
          <textarea
            rows={2}
            value={safeHero.description || ''}
            onChange={(e) => onChangeHero({ ...safeHero, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <Input
          label="Hero Estimate Note"
          value={safeHero.estimateNote || ''}
          onChange={(e) => onChangeHero({ ...safeHero, estimateNote: e.target.value })}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">Trust Highlights</label>
            <Button variant="secondary" size="xs" onClick={addTrustPoint} disabled={trustPoints.length >= 6}>
              <Plus className="h-3.5 w-3.5" />
              Add Highlight
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {trustPoints.map((tp, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={tp.label || ''}
                  onChange={(e) => updateTrustPoint(idx, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => removeTrustPoint(idx)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Calculator Notice & Order Guidelines */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Calculator Helper &amp; Order Guidelines
            </h3>
            <p className="text-xs text-slate-500">
              Manage estimator instructions, transparency notices, and pre-order guideline cards.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={addCard}>
            <Plus className="h-3.5 w-3.5" />
            Add Guideline Card
          </Button>
        </div>

        <Input
          label="Calculator Helper Note"
          value={safeInfo.calculatorHelperText || ''}
          onChange={(e) =>
            onChangeInfo({ ...safeInfo, calculatorHelperText: e.target.value })
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Estimate Notice Title"
            value={safeInfo.estimateNoticeTitle || ''}
            onChange={(e) =>
              onChangeInfo({ ...safeInfo, estimateNoticeTitle: e.target.value })
            }
          />
          <div className="sm:col-span-2">
            <Input
              label="Estimate Notice Description"
              value={safeInfo.estimateNoticeBody || ''}
              onChange={(e) =>
                onChangeInfo({ ...safeInfo, estimateNoticeBody: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {guidelineCards.map((card, idx) => (
            <div key={card.id || idx} className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) => updateCard(idx, 'title', e.target.value)}
                  placeholder="Card Title"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => removeCard(idx)}
                  className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={card.description}
                onChange={(e) => updateCard(idx, 'description', e.target.value)}
                placeholder="Guideline description..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
