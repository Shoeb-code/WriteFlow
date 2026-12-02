import { Link } from 'react-router-dom';
import { Eye, MessageSquare } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatDate';

export default function RequestTable({
  requests = [],
  isAdmin = false,
  basePath = '/client/requests',
  emptyTitle = 'No writing requests found',
  emptyDescription = 'Try adjusting your filters or submit a new writing request.',
}) {
  if (!requests.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <p className="text-sm font-semibold text-slate-800">{emptyTitle}</p>
        <p className="mt-1 text-sm text-slate-500">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Request ID</th>
              {isAdmin && <th className="px-4 py-3.5">Client</th>}
              <th className="px-4 py-3.5">Request Title</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Submitted</th>
              {isAdmin && <th className="px-4 py-3.5">Preferred Date</th>}
              <th className="px-4 py-3.5">{isAdmin ? 'Assigned Delivery' : 'Delivery Date'}</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {requests.map((req) => (
              <tr key={req._id} className="transition-colors hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-blue-600">
                  <div className="flex items-center gap-2">
                    <span>{req.requestId}</span>
                    {req.unreadCount > 0 && (
                      <span
                        title={`${req.unreadCount} unread message(s)`}
                        className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700"
                      >
                        <MessageSquare className="h-2.5 w-2.5" />
                        {req.unreadCount}
                      </span>
                    )}
                  </div>
                </td>

                {isAdmin && (
                  <td className="px-4 py-3.5">
                    <div className="min-w-[140px]">
                      <p className="font-medium text-slate-900">{req.client?.name || 'Unknown'}</p>
                      <p className="text-xs text-slate-500">{req.client?.email}</p>
                    </div>
                  </td>
                )}

                <td className="px-4 py-3.5">
                  <p className="max-w-[220px] truncate font-medium text-slate-900" title={req.title}>
                    {req.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    {req.wordCount?.toLocaleString()} words
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{req.category}</td>

                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                  {formatDate(req.createdAt)}
                </td>

                {isAdmin && (
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                    {formatDate(req.preferredDeliveryDate)}
                  </td>
                )}

                <td className="whitespace-nowrap px-4 py-3.5">
                  {req.assignedDeliveryDate ? (
                    <span className="font-medium text-slate-900">
                      {formatDate(req.assignedDeliveryDate)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {isAdmin
                        ? 'Not assigned'
                        : `Pref: ${formatDate(req.preferredDeliveryDate)}`}
                    </span>
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge status={req.status} />
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Link
                    to={`${basePath}/${req.requestId}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {isAdmin ? 'Manage' : 'View Details'}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
