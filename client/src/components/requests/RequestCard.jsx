import { Link } from 'react-router-dom';
import { Calendar, FileText, MessageSquare, ArrowRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatDate';

export default function RequestCard({ request, basePath = '/client/requests' }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-xs font-semibold text-blue-600">{request.requestId}</span>
          <StatusBadge status={request.status} />
        </div>

        <h3 className="mt-2.5 line-clamp-1 text-base font-semibold text-slate-900">
          {request.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{request.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            {request.category}
          </span>
          <span>{request.wordCount?.toLocaleString()} words</span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>
            {request.assignedDeliveryDate
              ? `Due ${formatDate(request.assignedDeliveryDate)}`
              : `Pref ${formatDate(request.preferredDeliveryDate)}`}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {request.unreadCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
              <MessageSquare className="h-3 w-3" />
              {request.unreadCount}
            </span>
          )}
          <Link
            to={`${basePath}/${request.requestId}`}
            className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
          >
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
