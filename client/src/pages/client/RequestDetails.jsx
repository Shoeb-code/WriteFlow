import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Hash,
  Paperclip,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import { formatINR, resolveAttachmentUrl, WORDS_PER_PAGE } from '../../utils/constants';
import { formatDate, formatDateTime, formatFileSize } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import RequestTimeline from '../../components/requests/RequestTimeline';
import RequestConversation from '../../components/requests/RequestConversation';

export default function ClientRequestDetails() {
  const { requestId } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestService.getRequestDetails(requestId);
      setRequest(data.request);
    } catch (error) {
      toast.error(error.message || 'Could not load request details');
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  if (loading) {
    return <Loader label="Loading request details..." />;
  }

  if (!request) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-slate-900">Writing request not found</p>
        <Link
          to="/client/requests"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Requests
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/client/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Requests
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-bold text-blue-600">{request.requestId}</span>
            <StatusBadge status={request.status} />
          </div>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900">{request.title}</h2>
        </div>
      </div>

      {request.status === 'Rejected' && request.rejectionReason && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="text-sm font-semibold">Request Rejected</p>
            <p className="mt-0.5 text-sm text-rose-800">{request.rejectionReason}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: requirements + conversation */}
        <div className="space-y-6 lg:col-span-2">
          {/* Requirements Card */}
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
                <p className="text-xs font-medium text-slate-400">Word Count</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Hash className="h-4 w-4 text-blue-600" />
                  {request.wordCount?.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Preferred Date</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {formatDate(request.preferredDeliveryDate)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Assigned Delivery</p>
                <p className="mt-1 text-sm font-semibold text-blue-700">
                  {request.assignedDeliveryDate
                    ? formatDate(request.assignedDeliveryDate)
                    : 'Pending assignment'}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Detailed Description</h3>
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
              <h3 className="text-sm font-semibold text-slate-900">Reference Attachments</h3>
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
                <p className="mt-1.5 text-sm text-slate-400">No attachments provided.</p>
              )}
            </div>
          </section>

          {/* Conversation */}
          <RequestConversation requestId={request.requestId} />
        </div>

        {/* Right column: metadata + timeline */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Request Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Pricing Plan</span>
                <span className="font-semibold text-slate-900">
                  {request.pricingPlan || 'Standard'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pages</span>
                <span className="font-medium text-slate-900">
                  {request.pages || Math.max(1, Math.ceil((request.wordCount || WORDS_PER_PAGE) / WORDS_PER_PAGE))} page(s)
                </span>
              </div>
              {request.estimatedPrice > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Quote</span>
                  <span className="font-semibold text-blue-700">
                    {formatINR(request.estimatedPrice)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Submitted On</span>
                <span className="font-medium text-slate-900">{formatDateTime(request.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Last Updated</span>
                <span className="font-medium text-slate-900">{formatDateTime(request.updatedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Status</span>
                <StatusBadge status={request.status} />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Status History</h3>
            <RequestTimeline history={request.statusHistory} />
          </section>
        </div>
      </div>
    </div>
  );
}
