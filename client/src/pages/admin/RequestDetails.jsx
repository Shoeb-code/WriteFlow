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
  FileText,
  Hash,
  HelpCircle,
  Mail,
  Paperclip,
  Phone,
  User,
  XCircle,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import { formatINR, REQUEST_STATUSES, resolveAttachmentUrl } from '../../utils/constants';
import { formatDate, formatDateTime, formatFileSize, toInputDate } from '../../utils/formatDate';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import RequestTimeline from '../../components/requests/RequestTimeline';
import RequestConversation from '../../components/requests/RequestConversation';

export default function AdminRequestDetails() {
  const { requestId } = useParams();
  const [request, setRequest] = useState(null);
  const [clientSummary, setClientSummary] = useState({ totalRequests: 0 });
  const [loading, setLoading] = useState(true);

  // Action states
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [updatingDate, setUpdatingDate] = useState(false);

  // Modals
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  const [clarifyModalOpen, setClarifyModalOpen] = useState(false);
  const [clarifyMessage, setClarifyMessage] = useState('');
  const [sendingClarify, setSendingClarify] = useState(false);

  // Key to force conversation refresh when admin sends clarification message via modal
  const [conversationRefreshKey, setConversationRefreshKey] = useState(0);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestService.getAdminRequestDetails(requestId);
      setRequest(data.request);
      setClientSummary(data.clientSummary || { totalRequests: 0 });
      setSelectedStatus(data.request.status);
      setDeliveryDate(toInputDate(data.request.assignedDeliveryDate));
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
      setSelectedStatus(data.request.status);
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
      toast.error('Please select a delivery date');
      return;
    }
    setUpdatingDate(true);
    try {
      const data = await requestService.updateDeliveryDate(request.requestId, {
        assignedDeliveryDate: deliveryDate,
        note: deliveryNote,
      });
      setRequest(data.request);
      setDeliveryNote('');
      toast.success('Delivery date updated successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to update delivery date');
    } finally {
      setUpdatingDate(false);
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
      setSelectedStatus(data.request.status);
      setRejectModalOpen(false);
      setRejectionReason('');
      toast.success('Request rejected');
    } catch (error) {
      toast.error(error.message || 'Failed to reject request');
    } finally {
      setRejecting(false);
    }
  };

  const handleAskForDetails = async (e) => {
    e.preventDefault();
    if (!clarifyMessage.trim()) {
      toast.error('Please enter your question or details needed from the client.');
      return;
    }
    setSendingClarify(true);
    try {
      await requestService.sendMessage(request.requestId, {
        message: clarifyMessage.trim(),
      });
      const data = await requestService.updateRequestStatus(request.requestId, {
        status: 'Awaiting Client Response',
        note: 'Admin requested additional details from client.',
      });
      setRequest(data.request);
      setSelectedStatus(data.request.status);
      setClarifyModalOpen(false);
      setClarifyMessage('');
      setConversationRefreshKey((k) => k + 1);
      toast.success('Question sent and status set to Awaiting Client Response');
    } catch (error) {
      toast.error(error.message || 'Failed to send request for details');
    } finally {
      setSendingClarify(false);
    }
  };

  if (loading) {
    return <Loader label="Loading request workspace..." />;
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

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Request Queue
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-bold text-blue-600">{request.requestId}</span>
            <StatusBadge status={request.status} />
            <span className="text-xs text-slate-400">
              Submitted {formatDateTime(request.createdAt)}
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900">{request.title}</h2>
        </div>

        {/* One-Click Admin Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {request.status !== 'Accepted' && request.status !== 'Completed' && (
            <Button
              variant="primary"
              size="sm"
              loading={updatingStatus}
              onClick={() => handleQuickStatus('Accepted', 'Request accepted by administrator.')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Accept Request
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setClarifyModalOpen(true)}
          >
            <HelpCircle className="h-4 w-4 text-amber-600" />
            Ask for Details
          </Button>

          {request.status !== 'Completed' && (
            <Button
              variant="success"
              size="sm"
              loading={updatingStatus}
              onClick={() => handleQuickStatus('Completed', 'Writing request marked as completed.')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Completed
            </Button>
          )}

          {request.status !== 'Rejected' && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setRejectModalOpen(true)}
            >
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
        {/* Main Requirements + Conversation */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-5 sm:grid-cols-4">
              <div>
                <p className="text-xs font-medium text-slate-400">Category</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <FileText className="h-4 w-4 text-blue-600" />
                  {request.category}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Word Count / Pages</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Hash className="h-4 w-4 text-blue-600" />
                  {request.wordCount?.toLocaleString()} ({request.pages || 1}p)
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Plan &amp; Estimate</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {request.pricingPlan || 'Standard'}
                  {request.estimatedPrice > 0 ? ` · ${formatINR(request.estimatedPrice)}` : ''}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Client Preferred Date</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {formatDate(request.preferredDeliveryDate)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Assigned Delivery</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                  <CalendarCheck className="h-4 w-4 text-blue-600" />
                  {request.assignedDeliveryDate
                    ? formatDate(request.assignedDeliveryDate)
                    : 'Not set'}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Writing Requirements</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {request.description}
              </p>
            </div>

            {request.additionalInstructions && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Additional Instructions</h3>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 text-sm text-slate-600">
                  {request.additionalInstructions}
                </p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Uploaded Attachments</h3>
              {request.attachments?.length ? (
                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {request.attachments.map((file, idx) => (
                    <li key={file._id || idx}>
                      <a
                        href={resolveAttachmentUrl(file)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                      >
                        <span className="flex min-w-0 items-center gap-2 font-medium text-slate-700">
                          <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{file.originalName}</span>
                        </span>
                        <span className="ml-2 flex shrink-0 items-center gap-1.5 text-slate-400">
                          <span>{formatFileSize(file.size)}</span>
                          <Download className="h-3.5 w-3.5 text-blue-600" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-sm text-slate-400">No files attached by client.</p>
              )}
            </div>
          </section>

          <RequestConversation key={conversationRefreshKey} requestId={request.requestId} />
        </div>

        {/* Right Sidebar: Client Info, Delivery Date, Status Controls, Timeline */}
        <div className="space-y-6">
          {/* Client Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5">
            <h3 className="text-sm font-semibold text-slate-900">Client Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 text-slate-700">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium">{request.client?.name}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400" />
                <a href={`mailto:${request.client?.email}`} className="hover:text-blue-600">
                  {request.client?.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{request.client?.phone}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <span>Member since {formatDate(request.client?.createdAt)}</span>
                <span className="font-semibold text-slate-700">
                  {clientSummary.totalRequests} total requests
                </span>
              </div>
            </div>
          </section>

          {/* Delivery Date Assignment / Update */}
          <form
            onSubmit={handleDeliveryDateSubmit}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              {request.assignedDeliveryDate ? 'Update Delivery Date' : 'Assign Delivery Date'}
            </h3>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Delivery Date (Client preferred: {formatDate(request.preferredDeliveryDate)})
              </label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <input
              type="text"
              value={deliveryNote}
              onChange={(e) => setDeliveryNote(e.target.value)}
              placeholder="Optional schedule note..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <Button type="submit" loading={updatingDate} className="w-full" size="sm">
              {request.assignedDeliveryDate ? 'Update Delivery Date' : 'Assign Delivery Date'}
            </Button>
          </form>

          {/* Status Management */}
          <form
            onSubmit={handleStatusFormSubmit}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5"
          >
            <h3 className="text-sm font-semibold text-slate-900">Change Request Status</h3>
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

          {/* Status Timeline */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Audit & Status Timeline</h3>
            <RequestTimeline history={request.statusHistory} />
          </section>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Writing Request"
        description={`Provide a clear explanation for rejecting ${request.requestId}. This will be visible to the client.`}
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

      {/* Ask for More Details Modal */}
      <Modal
        isOpen={clarifyModalOpen}
        onClose={() => setClarifyModalOpen(false)}
        title="Ask Client for Additional Details"
        description="Your message will be posted to the request conversation and status will update to Awaiting Client Response."
      >
        <form onSubmit={handleAskForDetails} className="space-y-4">
          <textarea
            rows={4}
            required
            value={clarifyMessage}
            onChange={(e) => setClarifyMessage(e.target.value)}
            placeholder="e.g., Could you clarify the target audience and share any preferred reference links?"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setClarifyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={sendingClarify}>
              Send Request for Details
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
