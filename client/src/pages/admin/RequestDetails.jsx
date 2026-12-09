import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  IndianRupee,
  Lock,
  Mail,
  MessageCircle,
  Paperclip,
  Phone,
  PlayCircle,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import { pricingService } from '../../services/pricingService';
import {
  buildRequestPricingOptions,
  formatINR,
  normalizePricingPlans,
  REQUEST_PRICING_OPTIONS,
  REQUEST_STATUSES,
  resolveAttachmentUrl,
  toTelHref,
  toWhatsAppHref,
} from '../../utils/constants';
import { formatDate, formatDateTime, formatFileSize, toInputDate } from '../../utils/formatDate';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import RequestTimeline from '../../components/requests/RequestTimeline';
import RequestConversation from '../../components/requests/RequestConversation';

function isImageAttachment(file) {
  const mime = file.mimeType || file.fileType || '';
  const name = (file.originalName || file.fileName || '').toLowerCase();
  return mime.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/.test(name);
}

function isPdfAttachment(file) {
  const mime = file.mimeType || file.fileType || '';
  const name = (file.originalName || file.fileName || '').toLowerCase();
  return mime === 'application/pdf' || name.endsWith('.pdf');
}

export default function AdminRequestDetails() {
  const { requestId } = useParams();
  const [request, setRequest] = useState(null);
  const [clientSummary, setClientSummary] = useState({ totalRequests: 0 });
  const [loading, setLoading] = useState(true);

  // Action states
  const [selectedStatus, setSelectedStatus] = useState('New');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [updatingDate, setUpdatingDate] = useState(false);

  const [finalAmount, setFinalAmount] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('Standard');
  const [pricingNote, setPricingNote] = useState('');
  const [updatingPricing, setUpdatingPricing] = useState(false);
  const [pricingOptions, setPricingOptions] = useState(REQUEST_PRICING_OPTIONS);

  useEffect(() => {
    let active = true;
    pricingService
      .getPublicPlans()
      .then((res) => {
        if (!active || !res?.plans?.length) return;
        setPricingOptions(buildRequestPricingOptions(normalizePricingPlans(res.plans)));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Modals
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  const [previewFile, setPreviewFile] = useState(null);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState('');

  const syncFormState = (reqData) => {
    setSelectedStatus(reqData.status || 'New');
    setDeliveryDate(toInputDate(reqData.assignedCompletionDate || reqData.assignedDeliveryDate));
    setSelectedPlan(reqData.pricing?.plan || reqData.pricingPlan || 'Standard');
    const existingFinal = reqData.pricing?.finalAmount;
    const existingEst = reqData.pricing?.estimatedAmount ?? reqData.estimatedPrice ?? '';
    setFinalAmount(
      existingFinal !== null && existingFinal !== undefined
        ? String(existingFinal)
        : String(existingEst)
    );
    setAdminNotes(reqData.adminNotes || '');
  };

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestService.getAdminRequestDetails(requestId);
      setRequest(data.request);
      setClientSummary(data.clientSummary || { totalRequests: 1 });
      syncFormState(data.request);
    } catch (error) {
      toast.error(error.message || 'Failed to load request details');
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleQuickStatus = async (status, note) => {
    setUpdatingStatus(true);
    try {
      const data = await requestService.updateRequestStatus(request.requestId, { status, note });
      setRequest(data.request);
      syncFormState(data.request);
      toast.success(`Status updated to ${data.request.status}`);
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleStatusFormSubmit = async (e) => {
    e.preventDefault();
    if (selectedStatus === 'Rejected') {
      setRejectModalOpen(true);
      return;
    }
    await handleQuickStatus(selectedStatus, statusNote);
    setStatusNote('');
  };

  const handleDeliveryDateSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryDate) {
      toast.error('Please select a completion date');
      return;
    }
    setUpdatingDate(true);
    try {
      const data = await requestService.updateDeliveryDate(request.requestId, {
        assignedCompletionDate: deliveryDate,
        note: deliveryNote,
      });
      setRequest(data.request);
      syncFormState(data.request);
      setDeliveryNote('');
      toast.success('Completion date updated successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to update completion date');
    } finally {
      setUpdatingDate(false);
    }
  };

  const handlePricingSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(finalAmount);
    if (finalAmount === '' || Number.isNaN(numeric) || numeric < 0) {
      toast.error('Please enter a valid final amount');
      return;
    }
    setUpdatingPricing(true);
    try {
      const data = await requestService.updatePricing(request.requestId, {
        finalAmount: numeric,
        plan: selectedPlan,
        note: pricingNote,
      });
      setRequest(data.request);
      syncFormState(data.request);
      setPricingNote('');
      toast.success('Final pricing confirmed');
    } catch (error) {
      toast.error(error.message || 'Failed to update pricing');
    } finally {
      setUpdatingPricing(false);
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    setSavingNotes(true);
    try {
      const data = await requestService.updateAdminNotes(request.requestId, { adminNotes });
      setRequest(data.request);
      toast.success('Internal admin notes saved');
    } catch (error) {
      toast.error(error.message || 'Failed to save admin notes');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    setDeletingAttachmentId(attachmentId);
    try {
      const data = await requestService.deleteAttachment(request.requestId, attachmentId);
      setRequest(data.request);
      toast.success('Attachment removed');
    } catch (error) {
      toast.error(error.message || 'Failed to delete attachment');
    } finally {
      setDeletingAttachmentId('');
    }
  };

  const handleRejectConfirm = async (e) => {
    e.preventDefault();
    if (rejectionReason.trim().length < 5) {
      toast.error('Please enter a clear rejection reason (at least 5 characters).');
      return;
    }
    setRejecting(true);
    try {
      const data = await requestService.rejectRequest(request.requestId, {
        reason: rejectionReason.trim(),
      });
      setRequest(data.request);
      syncFormState(data.request);
      setRejectModalOpen(false);
      setRejectionReason('');
      toast.success('Request rejected');
    } catch (error) {
      toast.error(error.message || 'Failed to reject request');
    } finally {
      setRejecting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading work request details..." />;
  }

  if (!request) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-slate-900">Request not found</p>
        <Link
          to="/admin/requests"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Requests
        </Link>
      </div>
    );
  }

  const refId = request.referenceId || request.requestId;
  const clientName = request.clientInfo?.name || request.client?.name || 'Client';
  const clientEmail = request.clientInfo?.email || request.client?.email || '';
  const clientPhone = request.clientInfo?.phone || request.client?.phone || '';
  const whatsappRaw = request.clientInfo?.whatsappNumber || clientPhone;
  const whatsappUrl = whatsappRaw
    ? toWhatsAppHref(
        whatsappRaw,
        `Hello ${clientName}, regarding your WriteFlow work request (${refId}).`
      )
    : null;

  const work = request.workDetails || {};
  const workTypeLabel =
    work.workType === 'Other' && work.customWorkType
      ? `Other — ${work.customWorkType}`
      : work.workType || request.category;
  const totalPages = work.numberOfPages || request.pages || 1;
  const preferredDate = request.preferredCompletionDate || request.preferredDeliveryDate;
  const assignedDate = request.assignedCompletionDate || request.assignedDeliveryDate;
  const planName = request.pricing?.plan || request.pricingPlan || 'Standard';
  const pricePerPage = request.pricing?.pricePerPage ?? 0;
  const estAmount = request.pricing?.estimatedAmount ?? request.estimatedPrice ?? 0;
  const confirmedFinal = request.pricing?.finalAmount;

  return (
    <div className="space-y-6">
      {/* Header & Quick Admin Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Requests
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-bold text-blue-600">{refId}</span>
            <StatusBadge status={request.status} />
            <span className="text-xs text-slate-400">
              Submitted {formatDateTime(request.createdAt)}
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900">
            {work.topic || request.title}
          </h2>
        </div>

        {/* One-Click Admin Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {clientPhone && (
            <a
              href={toTelHref(clientPhone)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
            >
              <Phone className="h-3.5 w-3.5 text-blue-600" />
              Call Client
            </a>
          )}

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          )}

          {request.status !== 'Accepted' && request.status !== 'Completed' && (
            <Button
              variant="primary"
              size="sm"
              loading={updatingStatus}
              onClick={() => handleQuickStatus('Accepted', 'Request accepted by administrator.')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Accept
            </Button>
          )}

          {request.status !== 'In Progress' && request.status !== 'Completed' && (
            <Button
              variant="secondary"
              size="sm"
              loading={updatingStatus}
              onClick={() =>
                handleQuickStatus('In Progress', 'Work marked In Progress by administrator.')
              }
            >
              <PlayCircle className="h-4 w-4 text-blue-600" />
              In Progress
            </Button>
          )}

          {request.status !== 'Completed' && (
            <Button
              variant="success"
              size="sm"
              loading={updatingStatus}
              onClick={() => handleQuickStatus('Completed', 'Work request marked as completed.')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Completed
            </Button>
          )}

          {request.status !== 'Rejected' && (
            <Button variant="danger" size="sm" onClick={() => setRejectModalOpen(true)}>
              <XCircle className="h-4 w-4" />
              Reject
            </Button>
          )}
        </div>
      </div>

      {request.status === 'Rejected' && request.rejectionReason && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="text-sm font-semibold">Rejection Reason</p>
            <p className="mt-0.5 text-sm text-rose-800">{request.rejectionReason}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Work Info + Uploaded Documents + Internal Admin Notes */}
        <div className="space-y-6 lg:col-span-2">
          {/* Work Information */}
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
              Work Information
            </h3>

            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-slate-400">Reference Number</dt>
                <dd className="mt-0.5 font-mono font-semibold text-blue-600">{refId}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Work Type</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{workTypeLabel}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Subject</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{work.subject || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Course / Class</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{work.course || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">College / University</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{work.institution || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Semester / Year</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{work.semester || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Topic / Title</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {work.topic || request.title}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Number of Pages</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {totalPages} pages ({request.wordCount?.toLocaleString() || totalPages * 250} words)
                </dd>
              </div>
              {work.numberOfExperiments ? (
                <div>
                  <dt className="text-xs font-medium text-slate-400">Number of Experiments</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {work.numberOfExperiments}
                  </dd>
                </div>
              ) : null}
              {work.numberOfSubjects ? (
                <div>
                  <dt className="text-xs font-medium text-slate-400">Number of Subjects</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">{work.numberOfSubjects}</dd>
                </div>
              ) : null}
              {work.notebookType ? (
                <div>
                  <dt className="text-xs font-medium text-slate-400">Notebook Type</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">{work.notebookType}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs font-medium text-slate-400">Handwritten / Typed</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{work.workFormat || 'Typed'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Language</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{work.language || 'English'}</dd>
              </div>
            </dl>

            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-sm font-semibold text-slate-900">Detailed Description</h4>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {work.description || request.description}
              </p>
            </div>

            {(work.additionalInstructions || request.additionalInstructions) && (
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-sm font-semibold text-slate-900">Additional Instructions</h4>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 text-sm text-slate-600">
                  {work.additionalInstructions || request.additionalInstructions}
                </p>
              </div>
            )}
          </section>

          {/* Uploaded Documents */}
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900">Uploaded Documents</h3>
            {request.attachments?.length ? (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {request.attachments.map((file, idx) => {
                  const fileUrl = resolveAttachmentUrl(file);
                  const isImg = isImageAttachment(file);
                  const isPdf = isPdfAttachment(file);
                  const displayName = file.originalName || file.fileName || file.filename;

                  return (
                    <li
                      key={file._id || idx}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      {isImg && (
                        <button
                          type="button"
                          onClick={() => setPreviewFile(file)}
                          className="mb-3 overflow-hidden rounded-lg border border-slate-200 bg-white"
                        >
                          <img
                            src={fileUrl}
                            alt={displayName}
                            className="h-36 w-full object-cover transition-transform hover:scale-[1.02]"
                          />
                        </button>
                      )}

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{displayName}</span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5">
                        {(isImg || isPdf) && (
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Eye className="h-3 w-3" />
                            Preview
                          </button>
                        )}
                        <a
                          href={fileUrl}
                          download={displayName}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-600 hover:bg-blue-50"
                        >
                          <Download className="h-3 w-3" />
                          Download
                        </a>
                        <button
                          type="button"
                          disabled={deletingAttachmentId === file._id}
                          onClick={() => handleDeleteAttachment(file._id)}
                          className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No documents uploaded by client.</p>
            )}
          </section>

          {/* Private Internal Admin Notes */}
          <form
            onSubmit={handleSaveNotes}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-amber-600" />
                <h3 className="text-base font-semibold text-slate-900">Internal Admin Notes</h3>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                Private · Never shown to client
              </span>
            </div>
            <textarea
              rows={3}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Record internal writer assignment, call summary, or pricing discussion notes..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <div className="flex justify-end">
              <Button type="submit" variant="secondary" size="sm" loading={savingNotes}>
                Save Internal Notes
              </Button>
            </div>
          </form>

          {/* Legacy Client Portal Conversation (only when request belongs to a client User account) */}
          {request.client && <RequestConversation requestId={request.requestId} />}
        </div>

        {/* Right Sidebar: Client Info, Deadline, Pricing, Status & Activity History */}
        <div className="space-y-6">
          {/* Client Information */}
          <section className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900">Client Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 text-slate-800">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-semibold">{clientName}</span>
              </div>

              {clientEmail && (
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${clientEmail}`}
                    className="inline-flex min-w-0 items-center gap-2 font-medium text-blue-600 hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{clientEmail}</span>
                  </a>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      request.clientInfo?.emailVerified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {request.clientInfo?.emailVerified ? 'Email Verified' : 'Unverified'}
                  </span>
                </div>
              )}

              {clientPhone && (
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={toTelHref(clientPhone)}
                    className="inline-flex items-center gap-2 font-medium text-blue-600 hover:underline"
                  >
                    <Phone className="h-4 w-4 text-slate-400" />
                    {clientPhone}
                  </a>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      request.clientInfo?.phoneVerified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {request.clientInfo?.phoneVerified ? 'OTP Verified' : 'Primary'}
                  </span>
                </div>
              )}

              {whatsappRaw && (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-slate-700">
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    {whatsappRaw}
                  </span>
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Open
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              <div className="space-y-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <div className="flex items-center justify-between">
                  <span>Preferred Channel</span>
                  <span className="font-semibold text-slate-800">
                    {request.clientInfo?.preferredContactMethod || 'Call or WhatsApp'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Best Time to Contact</span>
                  <span className="font-semibold text-slate-800">
                    {request.clientInfo?.bestTimeToContact || 'Anytime'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Requests from this number</span>
                  <span className="font-semibold text-slate-800">{clientSummary.totalRequests}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Deadline Information */}
          <form
            onSubmit={handleDeliveryDateSubmit}
            className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="text-sm font-semibold text-slate-900">Deadline Information</h3>

            <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Client Preferred Date</span>
                <span className="font-semibold text-slate-800">{formatDate(preferredDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Completion Date</span>
                <span className="font-semibold text-blue-700">
                  {assignedDate ? formatDate(assignedDate) : 'Not assigned'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Delivery Status</span>
                <span className="font-semibold text-slate-800">{request.status}</span>
              </div>
              {request.deadlineNotes && (
                <p className="border-t border-slate-200 pt-2 text-slate-600">
                  Note: {request.deadlineNotes}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                {assignedDate ? 'Change Completion Date' : 'Assign Completion Date'}
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            <input
              type="text"
              value={deliveryNote}
              onChange={(e) => setDeliveryNote(e.target.value)}
              placeholder="Optional timeline note..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <Button type="submit" loading={updatingDate} className="w-full" size="sm">
              <CalendarCheck className="h-4 w-4" />
              {assignedDate ? 'Change Completion Date' : 'Assign Completion Date'}
            </Button>
          </form>

          {/* Pricing Information & Confirm Final Price */}
          <form
            onSubmit={handlePricingSubmit}
            className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">Pricing Information</h3>
            </div>

            <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Selected Plan</span>
                <span className="font-semibold text-slate-800">{planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Price Per Page</span>
                <span className="font-semibold text-slate-800">
                  {pricePerPage > 0 ? `₹${pricePerPage}/page` : 'To be suggested'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Pages</span>
                <span className="font-semibold text-slate-800">{totalPages}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Amount</span>
                <span className="font-semibold text-slate-800">
                  {planName === 'Not Sure' ? 'Not Sure' : formatINR(estAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="font-medium text-slate-600">Final Confirmed Amount</span>
                <span className="font-bold text-emerald-700">
                  {confirmedFinal !== null && confirmedFinal !== undefined
                    ? formatINR(confirmedFinal)
                    : 'Not confirmed'}
                </span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Pricing Plan</label>
              <select
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {pricingOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
                {selectedPlan &&
                  !pricingOptions.some((opt) => opt.id === selectedPlan) && (
                    <option value={selectedPlan}>{selectedPlan} (Legacy / Archived)</option>
                  )}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Final Confirmed Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                step="1"
                value={finalAmount}
                onChange={(e) => setFinalAmount(e.target.value)}
                placeholder="Enter confirmed INR amount"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <input
              type="text"
              value={pricingNote}
              onChange={(e) => setPricingNote(e.target.value)}
              placeholder="Optional pricing note..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />

            <Button type="submit" variant="secondary" loading={updatingPricing} className="w-full" size="sm">
              Update Final Price
            </Button>
          </form>

          {/* Status Management */}
          <form
            onSubmit={handleStatusFormSubmit}
            className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="text-sm font-semibold text-slate-900">Update Request Status</h3>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {REQUEST_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Optional status update note..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <Button type="submit" variant="secondary" loading={updatingStatus} className="w-full" size="sm">
              Save Status Update
            </Button>
          </form>

          {/* Activity History */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Activity History</h3>
            <RequestTimeline history={request.statusHistory} />
          </section>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Work Request"
        description={`Provide a clear explanation for rejecting ${refId}.`}
      >
        <form onSubmit={handleRejectConfirm} className="space-y-4">
          <textarea
            rows={4}
            required
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Explain why this request cannot be fulfilled..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={rejecting}>
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>

      {/* Attachment Preview Modal */}
      <Modal
        isOpen={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        title={previewFile?.originalName || previewFile?.fileName || 'Document Preview'}
        size="lg"
      >
        {previewFile && (
          <div className="space-y-4">
            {isImageAttachment(previewFile) ? (
              <img
                src={resolveAttachmentUrl(previewFile)}
                alt={previewFile.originalName || 'Attachment'}
                className="max-h-[70vh] w-full rounded-lg object-contain bg-slate-50"
              />
            ) : (
              <iframe
                src={resolveAttachmentUrl(previewFile)}
                title={previewFile.originalName || 'PDF Preview'}
                className="h-[70vh] w-full rounded-lg border border-slate-200"
              />
            )}
            <div className="flex justify-end">
              <a
                href={resolveAttachmentUrl(previewFile)}
                download={previewFile.originalName || previewFile.fileName}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download File
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
