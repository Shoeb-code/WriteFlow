import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Edit3,
  Eye,
  HelpCircle,
  History,
  IndianRupee,
  Layers,
  Plus,
  Rocket,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { pricingService } from '../../services/pricingService';
import { requestService } from '../../services/requestService';
import { formatINR } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import PageHeader from '../../components/admin/common/PageHeader';
import ConfirmModal from '../../components/admin/common/ConfirmModal';
import PlanEditorModal from '../../components/admin/pricing/PlanEditorModal';
import TimelineEditor from '../../components/admin/pricing/TimelineEditor';
import ContentInfoEditor from '../../components/admin/pricing/ContentInfoEditor';
import FaqEditor from '../../components/admin/pricing/FaqEditor';

const TABS = [
  { id: 'plans', label: 'Pricing Plans', icon: Layers },
  { id: 'timelines', label: 'Delivery Timelines', icon: Clock },
  { id: 'content', label: 'Hero & Guidelines', icon: Sparkles },
  { id: 'faqs', label: 'Pricing FAQs', icon: HelpCircle },
  { id: 'audit', label: 'Usage & Audit Log', icon: History },
];

export default function PricingManagement() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [activeTab, setActiveTab] = useState('plans');

  const [overview, setOverview] = useState(null);
  const [draftPlans, setDraftPlans] = useState([]);
  const [draftContent, setDraftContent] = useState({
    hero: {},
    deliveryTimeline: [],
    pricingInformation: {},
    faqs: [],
  });
  const [planBreakdown, setPlanBreakdown] = useState([]);

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);

  const hydrateOverview = useCallback((data) => {
    setOverview(data);
    setDraftPlans(data?.draft?.plans || []);
    setDraftContent({
      hero: data?.draft?.content?.hero || {},
      deliveryTimeline: data?.draft?.content?.deliveryTimeline || [],
      pricingInformation: data?.draft?.content?.pricingInformation || {},
      faqs: data?.draft?.content?.faqs || [],
    });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pricingRes, dashboardRes] = await Promise.all([
        pricingService.getAdminPricing(),
        requestService.getAdminDashboard().catch(() => null),
      ]);
      hydrateOverview(pricingRes);
      if (dashboardRes?.planBreakdown) {
        setPlanBreakdown(dashboardRes.planBreakdown);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load pricing CMS');
    } finally {
      setLoading(false);
    }
  }, [hydrateOverview]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSavePlanModal = async (payload) => {
    setSaving(true);
    try {
      const res = editingPlan
        ? await pricingService.updatePlan(editingPlan._id, payload)
        : await pricingService.createPlan(payload);
      hydrateOverview(res.overview);
      toast.success(
        editingPlan
          ? `Plan "${payload.name}" updated in draft`
          : `Plan "${payload.name}" added to draft`
      );
      setPlanModalOpen(false);
      setEditingPlan(null);
    } catch (error) {
      toast.error(error.message || 'Failed to save plan');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePlanField = async (plan, field, nextVal) => {
    setSaving(true);
    try {
      const res = await pricingService.updatePlan(plan._id, { [field]: nextVal });
      hydrateOverview(res.overview);
      toast.success(
        field === 'isActive'
          ? `${plan.name} marked ${nextVal ? 'active' : 'inactive'} in draft`
          : `${plan.name} ${nextVal ? 'marked as popular' : 'unmarked as popular'} in draft`
      );
    } catch (error) {
      toast.error(error.message || 'Unable to update plan');
    } finally {
      setSaving(false);
    }
  };

  const handleMovePlan = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= draftPlans.length) return;
    const reordered = [...draftPlans];
    [reordered[idx], reordered[target]] = [reordered[target], reordered[idx]];
    setDraftPlans(reordered);

    setSaving(true);
    try {
      const nextOverview = await pricingService.saveDraft({
        plans: reordered.map((p, order) => ({
          _id: p._id,
          name: p.name,
          slug: p.slug,
          pricePerPage: p.pricePerPage,
          shortDescription: p.shortDescription,
          description: p.description,
          features: p.features,
          turnaroundLabel: p.turnaroundLabel,
          ctaLabel: p.ctaLabel,
          badge: p.badge,
          isPopular: p.isPopular,
          isActive: p.isActive,
          displayOrder: order,
          comparison: p.comparison,
        })),
      });
      hydrateOverview(nextOverview);
      toast.success('Plan display order saved to draft');
    } catch (error) {
      toast.error(error.message || 'Failed to reorder plans');
      loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlanConfirm = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await pricingService.deletePlan(deleteTarget._id);
      hydrateOverview(res.overview);
      toast.success(`Deleted "${deleteTarget.name}" from draft`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.message || 'Unable to delete plan');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAllDraft = async () => {
    setSaving(true);
    try {
      const nextOverview = await pricingService.saveDraft({
        plans: draftPlans.map((p, idx) => ({
          _id: p._id,
          name: p.name,
          slug: p.slug,
          pricePerPage: p.pricePerPage,
          shortDescription: p.shortDescription,
          description: p.description,
          features: p.features,
          turnaroundLabel: p.turnaroundLabel,
          ctaLabel: p.ctaLabel,
          badge: p.badge,
          isPopular: p.isPopular,
          isActive: p.isActive,
          displayOrder: idx,
          comparison: p.comparison,
        })),
        content: {
          hero: draftContent.hero,
          deliveryTimeline: draftContent.deliveryTimeline,
          pricingInformation: draftContent.pricingInformation,
          faqs: draftContent.faqs,
        },
      });
      hydrateOverview(nextOverview);
      toast.success('All draft changes saved cleanly');
    } catch (error) {
      toast.error(error.message || 'Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      // Save any unsubmitted in-memory draft changes first, then publish
      await pricingService.saveDraft({
        plans: draftPlans.map((p, idx) => ({
          _id: p._id,
          name: p.name,
          slug: p.slug,
          pricePerPage: p.pricePerPage,
          shortDescription: p.shortDescription,
          description: p.description,
          features: p.features,
          turnaroundLabel: p.turnaroundLabel,
          ctaLabel: p.ctaLabel,
          badge: p.badge,
          isPopular: p.isPopular,
          isActive: p.isActive,
          displayOrder: idx,
          comparison: p.comparison,
        })),
        content: {
          hero: draftContent.hero,
          deliveryTimeline: draftContent.deliveryTimeline,
          pricingInformation: draftContent.pricingInformation,
          faqs: draftContent.faqs,
        },
      });
      const publishedOverview = await pricingService.publishChanges();
      hydrateOverview(publishedOverview);
      toast.success('Pricing changes published live to website & quote calculator!');
      setPublishConfirmOpen(false);
    } catch (error) {
      toast.error(error.message || 'Failed to publish pricing changes');
    } finally {
      setPublishing(false);
    }
  };

  if (loading || !overview) {
    return <Loader label="Loading Pricing CMS..." />;
  }

  const summary = overview.summary || {};
  const auditHistory = overview.auditHistory || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Business Management"
        title="Pricing Management CMS"
        description="Edit per-page pricing plans, features, delivery timelines, guidelines, and FAQs. Save and preview drafts before publishing live."
        meta={
          summary.hasUnpublishedChanges ? (
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              Unpublished Draft Changes
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Live &amp; Synced
            </span>
          )
        }
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setEditingPlan(null);
                setPlanModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add New Plan
            </Button>
            <Link
              to="/pricing?preview=draft"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Draft
            </Link>
            <Button variant="secondary" size="sm" onClick={handleSaveAllDraft} loading={saving}>
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </Button>
            <Button size="sm" onClick={() => setPublishConfirmOpen(true)} loading={publishing}>
              <Rocket className="h-3.5 w-3.5" />
              Publish Changes
            </Button>
          </>
        }
      />

      {/* Top Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Plans (Draft)
            </span>
            <Layers className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.totalActivePlans}{' '}
            <span className="text-xs font-medium text-slate-400">/ {summary.totalPlans} total</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Lowest Rate / Page
            </span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatINR(summary.lowestPricePerPage || 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Highest Rate / Page
            </span>
            <IndianRupee className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatINR(summary.highestPricePerPage || 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Last Published
            </span>
            <Clock className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {summary.lastPublishedAt ? formatDateTime(summary.lastPublishedAt) : 'Not published yet'}
          </p>
        </div>
      </section>

      {/* CMS Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Pricing Plans */}
      {activeTab === 'plans' && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {draftPlans.map((plan, idx) => (
              <div
                key={plan._id || plan.slug}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 shadow-2xs transition-colors ${
                  plan.isActive === false
                    ? 'border-slate-200 opacity-70'
                    : plan.isPopular
                      ? 'border-blue-300 ring-1 ring-blue-100'
                      : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                        {plan.isPopular && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                            Popular
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            plan.isActive !== false
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {plan.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-slate-400">slug: {plan.slug}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMovePlan(idx, -1)}
                        disabled={idx === 0 || saving}
                        className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-35"
                        title="Move left / up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePlan(idx, 1)}
                        disabled={idx === draftPlans.length - 1 || saving}
                        className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-35"
                        title="Move right / down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5 border-y border-slate-100 py-3">
                    <span className="text-3xl font-bold text-slate-900">
                      {formatINR(plan.pricePerPage)}
                    </span>
                    <span className="text-xs font-medium text-slate-500">/ page</span>
                    {plan.referencedRequestsCount > 0 && (
                      <span className="ml-auto rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {plan.referencedRequestsCount} reqs
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    {plan.shortDescription || 'No short description provided.'}
                  </p>

                  <ul className="mt-4 space-y-1.5">
                    {(plan.features || []).slice(0, 5).map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-600">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                    {(plan.features || []).length > 5 && (
                      <li className="text-[11px] font-medium text-slate-400">
                        + {plan.features.length - 5} more feature(s)
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={plan.isActive !== false}
                        disabled={saving}
                        onChange={(e) => handleTogglePlanField(plan, 'isActive', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      Active
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(plan.isPopular)}
                        disabled={saving}
                        onChange={(e) => handleTogglePlanField(plan, 'isPopular', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      Popular Highlight
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="xs"
                      className="flex-1"
                      onClick={() => {
                        setEditingPlan(plan);
                        setPlanModalOpen(true);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Plan
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => setDeleteTarget(plan)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 2: Delivery Timelines */}
      {activeTab === 'timelines' && (
        <TimelineEditor
          rows={draftContent.deliveryTimeline}
          onChange={(rows) => setDraftContent((prev) => ({ ...prev, deliveryTimeline: rows }))}
          onSaveDraft={handleSaveAllDraft}
          saving={saving}
        />
      )}

      {/* Tab 3: Hero & Pricing Information */}
      {activeTab === 'content' && (
        <ContentInfoEditor
          hero={draftContent.hero}
          pricingInformation={draftContent.pricingInformation}
          onChangeHero={(hero) => setDraftContent((prev) => ({ ...prev, hero }))}
          onChangeInfo={(pricingInformation) =>
            setDraftContent((prev) => ({ ...prev, pricingInformation }))
          }
          onSaveDraft={handleSaveAllDraft}
          saving={saving}
        />
      )}

      {/* Tab 4: FAQs */}
      {activeTab === 'faqs' && (
        <FaqEditor
          faqs={draftContent.faqs}
          onChange={(faqs) => setDraftContent((prev) => ({ ...prev, faqs }))}
          onSaveDraft={handleSaveAllDraft}
          saving={saving}
        />
      )}

      {/* Tab 5: Live Usage & Audit Log */}
      {activeTab === 'audit' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-base font-bold text-slate-900">Historical Request Breakdown</h3>
            <p className="mt-1 text-xs text-slate-500">
              Existing requests keep an immutable pricing snapshot from their submission date.
            </p>
            {planBreakdown.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No requests recorded yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Plan Name</th>
                      <th className="px-3 py-2.5">Requests</th>
                      <th className="px-3 py-2.5">Total Pages</th>
                      <th className="px-3 py-2.5 text-right">Confirmed / Est. Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {planBreakdown.map((item) => (
                      <tr key={item.plan}>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">{item.plan}</td>
                        <td className="px-3 py-2.5 text-slate-700">{item.count}</td>
                        <td className="px-3 py-2.5 text-slate-700">{item.totalPages}</td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                          {formatINR(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-base font-bold text-slate-900">Pricing CMS Audit Log</h3>
            <p className="mt-1 text-xs text-slate-500">
              Latest draft saves, plan modifications, and live publishes.
            </p>
            <ul className="mt-4 space-y-2.5">
              {auditHistory.length === 0 ? (
                <li className="text-xs text-slate-500">No CMS audit entries yet.</li>
              ) : (
                auditHistory.map((entry, idx) => (
                  <li
                    key={`${entry.timestamp}-${idx}`}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="inline-block rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                        {entry.action}
                      </span>
                      <p className="mt-1 font-medium text-slate-800">{entry.summary}</p>
                      <p className="text-[11px] text-slate-400">
                        by {entry.actorName || 'Admin'} {entry.actorEmail ? `(${entry.actorEmail})` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Plan Add/Edit Modal */}
      <PlanEditorModal
        isOpen={planModalOpen}
        onClose={() => {
          setPlanModalOpen(false);
          setEditingPlan(null);
        }}
        initialPlan={editingPlan}
        onSave={handleSavePlanModal}
        saving={saving}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeletePlanConfirm}
        title={`Delete "${deleteTarget?.name || ''}"?`}
        description="This removes the plan from your draft workspace."
        detail={
          deleteTarget?.referencedRequestsCount > 0
            ? `${deleteTarget.referencedRequestsCount} existing client request(s) reference this plan. Deletion will be blocked — deactivate the plan instead so historical records remain intact.`
            : 'Plans with zero existing client requests can be safely removed.'
        }
        confirmLabel="Delete Plan"
        variant="danger"
        loading={saving}
      />

      {/* Publish Confirmation Modal */}
      <ConfirmModal
        isOpen={publishConfirmOpen}
        onClose={() => setPublishConfirmOpen(false)}
        onConfirm={handlePublish}
        title="Publish Pricing Changes Live?"
        description="Publishing immediately updates `/pricing`, the Quote Calculator, and the client work request form (`/register`)."
        detail="Existing client requests will preserve their original submitted per-page rate and estimated amount snapshot."
        confirmLabel="Publish Live Now"
        variant="primary"
        loading={publishing}
      />
    </div>
  );
}
