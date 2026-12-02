import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  User,
  Users,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import { toTelHref, toWhatsAppHref } from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/admin/common/PageHeader';
import SearchInput from '../../components/admin/common/SearchInput';
import EmptyState from '../../components/admin/common/EmptyState';

export default function Clients() {
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestService.getClients({ search, page, limit: 12 });
      setClients(data.clients || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toast.error(error.message || 'Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(fetchClients, 200);
    return () => clearTimeout(timer);
  }, [fetchClients]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Client Management"
        title="Client Directory"
        description={`${pagination.total} unique client${pagination.total === 1 ? '' : 's'} grouped automatically by contact number.`}
        actions={
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search client name or phone..."
            className="w-full sm:w-72"
          />
        }
      />

      {loading ? (
        <Loader label="Loading client directory..." />
      ) : clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients found"
          description="Clients appear here automatically as work requests are submitted."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {clients.map((client) => {
              const waUrl = toWhatsAppHref(client.whatsappNumber || client.phone);
              return (
                <div
                  key={client._id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                          {client.name?.charAt(0)?.toUpperCase() || <User className="h-4 w-4" />}
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">{client.name}</h3>
                          <p className="text-xs text-slate-400">
                            Latest: {formatDate(client.lastRequestAt)} · {client.latestWorkCategory}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <a
                        href={toTelHref(client.phone)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Phone className="h-3.5 w-3.5 text-blue-600" />
                        {client.phone}
                      </a>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg bg-slate-50 py-2">
                        <p className="text-xs font-bold text-slate-900">
                          {client.requestStats?.totalRequests || 0}
                        </p>
                        <p className="text-[11px] text-slate-500">Total</p>
                      </div>
                      <div className="rounded-lg bg-amber-50/70 py-2">
                        <p className="text-xs font-bold text-amber-700">
                          {client.requestStats?.pendingRequests || 0}
                        </p>
                        <p className="text-[11px] text-amber-700/80">Pending</p>
                      </div>
                      <div className="rounded-lg bg-emerald-50/70 py-2">
                        <p className="text-xs font-bold text-emerald-700">
                          {client.requestStats?.completedRequests || 0}
                        </p>
                        <p className="text-[11px] text-emerald-700/80">Completed</p>
                      </div>
                    </div>

                    <Link
                      to={`/admin/requests?search=${encodeURIComponent(client.phone)}`}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-600"
                    >
                      View Requests
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
