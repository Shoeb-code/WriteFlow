import { AlertCircle, ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Button from '../../common/Button';

export default function TimelineEditor({ rows = [], onChange, onSaveDraft, saving = false }) {
  const handleField = (idx, field, value) => {
    const next = rows.map((row, i) => (i === idx ? { ...row, [field]: value } : row));
    onChange(next);
  };

  const handleAddRow = () => {
    const last = rows[rows.length - 1];
    const nextMin = last?.maxPages ? Number(last.maxPages) + 1 : 1;
    onChange([
      ...rows,
      {
        id: `tl-${Date.now().toString(36)}`,
        rangeLabel: `${nextMin}–${nextMin + 4} pages`,
        minPages: nextMin,
        maxPages: nextMin + 4,
        estimateText: '3–4 days',
        minDays: 3,
        maxDays: 4,
        isActive: true,
        displayOrder: rows.length,
      },
    ]);
  };

  const handleDeleteRow = (idx) => {
    onChange(rows.filter((_, i) => i !== idx));
  };

  const handleMoveRow = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next.map((r, i) => ({ ...r, displayOrder: i })));
  };

  // Detect obvious range overlap client-side so admin sees immediate feedback
  const overlapWarning = (() => {
    const active = rows
      .filter((r) => r.isActive !== false)
      .map((r) => ({
        rangeLabel: r.rangeLabel || 'Untitled tier',
        minPages: Number(r.minPages) || 1,
        maxPages: r.maxPages === '' || r.maxPages === null ? null : Number(r.maxPages),
      }))
      .sort((a, b) => a.minPages - b.minPages);

    for (let i = 0; i < active.length; i += 1) {
      const cur = active[i];
      if (cur.maxPages !== null && cur.maxPages < cur.minPages) {
        return `Invalid range "${cur.rangeLabel}": Max pages cannot be less than min pages.`;
      }
      if (i > 0) {
        const prev = active[i - 1];
        const prevEnd = prev.maxPages === null ? Infinity : prev.maxPages;
        if (cur.minPages <= prevEnd) {
          return `Overlapping ranges: "${prev.rangeLabel}" overlaps with "${cur.rangeLabel}".`;
        }
      }
    }
    return '';
  })();

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-slate-900">Estimated Delivery Timelines</h3>
          <p className="text-xs text-slate-500">
            Configure page ranges shown on the Pricing page and quote calculator. Leave Max Pages
            blank for an open-ended upper tier (e.g. 30+ pages).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleAddRow}>
            <Plus className="h-3.5 w-3.5" />
            Add Page Range
          </Button>
          <Button size="sm" onClick={onSaveDraft} loading={saving} disabled={Boolean(overlapWarning)}>
            Save Timelines Draft
          </Button>
        </div>
      </div>

      {overlapWarning && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{overlapWarning}</span>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-[820px] w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-3 py-3">Order</th>
              <th className="px-3 py-3">Range Label</th>
              <th className="px-3 py-3">Min Pages</th>
              <th className="px-3 py-3">Max Pages</th>
              <th className="px-3 py-3">Estimated Delivery Text</th>
              <th className="px-3 py-3">Max Days (Date Hint)</th>
              <th className="px-3 py-3">Active</th>
              <th className="px-3 py-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-slate-50/60">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveRow(idx, -1)}
                      disabled={idx === 0}
                      className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveRow(idx, 1)}
                      disabled={idx === rows.length - 1}
                      className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="text"
                    value={row.rangeLabel}
                    onChange={(e) => handleField(idx, 'rangeLabel', e.target.value)}
                    className="w-32 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    min="1"
                    value={row.minPages}
                    onChange={(e) => handleField(idx, 'minPages', Number(e.target.value) || 1)}
                    className="w-20 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    min="1"
                    placeholder="Open (30+)"
                    value={row.maxPages ?? ''}
                    onChange={(e) =>
                      handleField(idx, 'maxPages', e.target.value === '' ? null : Number(e.target.value))
                    }
                    className="w-24 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="text"
                    value={row.estimateText}
                    onChange={(e) => handleField(idx, 'estimateText', e.target.value)}
                    placeholder="e.g. 2–3 days"
                    className="w-36 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={row.maxDays ?? ''}
                    onChange={(e) =>
                      handleField(idx, 'maxDays', e.target.value === '' ? null : Number(e.target.value))
                    }
                    className="w-20 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={row.isActive !== false}
                    onChange={(e) => handleField(idx, 'isActive', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteRow(idx)}
                    className="rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label="Remove timeline tier"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
