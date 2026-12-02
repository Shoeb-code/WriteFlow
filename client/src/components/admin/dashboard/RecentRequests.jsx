import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Eye, Phone, Search } from 'lucide-react';
import StatusBadge from '../../common/StatusBadge';
import { toTelHref } from '../../../utils/constants';
import { formatDate } from '../../../utils/formatDate';

const PAGE_SIZE = 5;

export default function RecentRequests({ requests = [] }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter((req) => {
      const refId = (req.referenceId || req.requestId || '').toLowerCase();
      const name = (req.clientInfo?.name || req.client?.name || '').toLowerCase();
      const phone = (req.clientInfo?.phone || req.client?.phone || '').toLowerCase();
      const subject = (req.workDetails?.subject || req.title || '').toLowerCase();
      const workType = (req.workDetails?.workType || req.category || '').toLowerCase();
      return (
        refId.includes(q) ||
        name.includes(q) ||
        phone.includes(q) ||
        subject.includes(q) ||
        workType.includes(q)
      );
    });
  }, [requests, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent Requests</h3>
          <p className="text-xs text-slate-500">Latest client submissions (newest first)</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter recent requests..."
              className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-56"
            />
          </div>
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Requests
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No client requests yet. New submissions will appear here.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 px-6 py-10 text-center">
          <p className="text-sm text-slate-500">No recent requests match &ldquo;{search}&rdquo;.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Reference ID</th>
                  <th className="px-4 py-3 whitespace-nowrap">Client Name</th>
                  <th className="px-4 py-3 whitespace-nowrap">Phone</th>
                  <th className="px-4 py-3 whitespace-nowrap">Work Type</th>
                  <th className="px-4 py-3 whitespace-nowrap">Subject</th>
                  <th className="px-4 py-3 whitespace-nowrap">Pages</th>
                  <th className="px-4 py-3 whitespace-nowrap">Preferred Date</th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {visible.map((req) => {
                  const refId = req.referenceId || req.requestId;
                  const clientName = req.clientInfo?.name || req.client?.name || 'Client';
                  const clientPhone = req.clientInfo?.phone || req.client?.phone || '';
                  const workType = req.workDetails?.workType || req.category;
                  const subject =
                    req.workDetails?.subject || req.workDetails?.topic || req.title || '—';
                  const pages = req.workDetails?.numberOfPages || req.pages || 1;
                  const preferredDate = req.preferredCompletionDate || req.preferredDeliveryDate;

                  return (
                    <tr
                      key={req._id}
                      onClick={() => navigate(`/admin/requests/${refId}`)}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-blue-600">
                        {refId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {clientName}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3 text-xs text-slate-700"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {clientPhone ? (
                          <a
                            href={toTelHref(clientPhone)}
                            className="inline-flex items-center gap-1 hover:text-blue-600"
                          >
                            <Phone className="h-3 w-3 text-slate-400" />
                            {clientPhone}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-800">
                        {workType}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <span className="block max-w-[160px] truncate">{subject}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">{pages}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {formatDate(preferredDate)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link
                          to={`/admin/requests/${refId}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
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

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
