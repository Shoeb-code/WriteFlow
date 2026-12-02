import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarCheck, Eye, Phone } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { toTelHref } from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import PageHeader from '../../components/admin/common/PageHeader';
import EmptyState from '../../components/admin/common/EmptyState';

function deadlineBadge(dateValue) {
  const target = new Date(dateValue);
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate()
  );
  const diff = Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (diff < 0) return { label: 'Overdue', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
  if (diff === 0) return { label: 'Due Today', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  if (diff === 1) return { label: 'Due Tomorrow', cls: 'bg-orange-50 text-orange-700 border-orange-200' };
  if (diff <= 7) return { label: 'Due This Week', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
  return { label: 'Upcoming', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
}

export default function AdminDeadlines() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await requestService.getAdminRequests({
          deadlines: 'upcoming',
          limit: 50,
        });
        if (active) setRequests(data.requests || []);
      } catch (error) {
        if (active) toast.error(error.message || 'Failed to load deadlines');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading assigned deadlines..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Work Schedule"
        title="Assigned Completion Deadlines"
        description="Active requests sorted by nearest admin-assigned completion date."
        actions={
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            View All Requests
          </Link>
        }
      />

      {requests.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No assigned completion deadlines yet"
          description="Open any active request and assign a completion date to track it here."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Deadline</th>
                  <th className="px-4 py-3.5">Assigned Date</th>
                  <th className="px-4 py-3.5">Reference ID</th>
                  <th className="px-4 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Work Category</th>
                  <th className="px-4 py-3.5">Pages</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => {
                  const refId = req.referenceId || req.requestId;
                  const assignedDate = req.assignedCompletionDate || req.assignedDeliveryDate;
                  const badge = deadlineBadge(assignedDate);
                  const clientName = req.clientInfo?.name || req.client?.name || 'Client';
                  const clientPhone = req.clientInfo?.phone || req.client?.phone || '';
                  const pages = req.workDetails?.numberOfPages || req.pages || 1;
                  const workType = req.workDetails?.workType || req.category;

                  return (
                    <tr key={req._id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-900">
                        {formatDate(assignedDate)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-blue-600">
                        {refId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <p className="font-medium text-slate-900">{clientName}</p>
                        {clientPhone && (
                          <a
                            href={toTelHref(clientPhone)}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600"
                          >
                            <Phone className="h-3 w-3" />
                            {clientPhone}
                          </a>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{workType}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{pages}</td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <Link
                          to={`/admin/requests/${refId}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
