import { Link } from 'react-router-dom';
import { Eye, MessageSquare, Phone } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatDate';
import { formatINR, toTelHref } from '../../utils/constants';

export default function RequestTable({
  requests = [],
  isAdmin = false,
  basePath = '/client/requests',
  emptyTitle = 'No writing requests found',
  emptyDescription = 'Try adjusting your filters or submit a new work request.',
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
              <th className="px-4 py-3.5 whitespace-nowrap">Reference ID</th>
              {isAdmin && <th className="px-4 py-3.5 whitespace-nowrap">Client Name</th>}
              {isAdmin && <th className="px-4 py-3.5 whitespace-nowrap">Phone Number</th>}
              <th className="px-4 py-3.5 whitespace-nowrap">
                {isAdmin ? 'Work Type' : 'Request Title'}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {isAdmin ? 'Subject' : 'Category'}
              </th>
              {isAdmin && <th className="px-4 py-3.5 whitespace-nowrap">Pages</th>}
              <th className="px-4 py-3.5 whitespace-nowrap">
                {isAdmin ? 'Preferred Date' : 'Submitted'}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {isAdmin ? 'Assigned Date' : 'Delivery Date'}
              </th>
              {isAdmin && <th className="px-4 py-3.5 whitespace-nowrap">Estimated Amount</th>}
              <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {requests.map((req) => {
              const refId = req.referenceId || req.requestId;
              const clientName = req.clientInfo?.name || req.client?.name || 'Client';
              const clientPhone = req.clientInfo?.phone || req.client?.phone || '—';
              const workType = req.workDetails?.workType || req.category;
              const subject = req.workDetails?.subject || req.workDetails?.topic || req.title || '—';
              const pages = req.workDetails?.numberOfPages || req.pages || 1;
              const preferredDate = req.preferredCompletionDate || req.preferredDeliveryDate;
              const assignedDate = req.assignedCompletionDate || req.assignedDeliveryDate;
              const plan = req.pricing?.plan || req.pricingPlan;
              const estAmount = req.pricing?.estimatedAmount ?? req.estimatedPrice ?? 0;
              const finalAmount = req.pricing?.finalAmount;

              return (
                <tr key={req._id} className="transition-colors hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-blue-600">
                    <div className="flex items-center gap-2">
                      <span>{refId}</span>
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
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                      {clientName}
                    </td>
                  )}

                  {isAdmin && (
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                      {clientPhone !== '—' ? (
                        <a
                          href={toTelHref(clientPhone)}
                          className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-600"
                        >
                          <Phone className="h-3 w-3 text-slate-400" />
                          {clientPhone}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}

                  <td className="px-4 py-3.5">
                    {isAdmin ? (
                      <span className="whitespace-nowrap font-medium text-slate-900">
                        {workType}
                      </span>
                    ) : (
                      <>
                        <p
                          className="max-w-[220px] truncate font-medium text-slate-900"
                          title={req.title}
                        >
                          {req.title}
                        </p>
                        <p className="text-xs text-slate-400">{pages} pages</p>
                      </>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-slate-600">
                    <span className="block max-w-[180px] truncate" title={subject}>
                      {isAdmin ? subject : req.category}
                    </span>
                  </td>

                  {isAdmin && (
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{pages}</td>
                  )}

                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                    {isAdmin ? formatDate(preferredDate) : formatDate(req.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    {assignedDate ? (
                      <span className="font-medium text-slate-900">{formatDate(assignedDate)}</span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {isAdmin ? 'Not assigned' : `Pref: ${formatDate(preferredDate)}`}
                      </span>
                    )}
                  </td>

                  {isAdmin && (
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-slate-800">
                      {finalAmount !== null && finalAmount !== undefined ? (
                        <span className="text-emerald-700" title="Admin-confirmed final price">
                          {formatINR(finalAmount)} (Final)
                        </span>
                      ) : plan === 'Not Sure' ? (
                        <span className="text-slate-500">Admin to suggest</span>
                      ) : (
                        <span>
                          {formatINR(estAmount)}{' '}
                          <span className="font-normal text-slate-400">({plan})</span>
                        </span>
                      )}
                    </td>
                  )}

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <StatusBadge status={req.status} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <Link
                      to={`${basePath}/${refId}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
