import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { REQUEST_STATUSES, WORK_TYPES } from '../../utils/constants';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import PageHeader from '../../components/admin/common/PageHeader';
import SearchInput from '../../components/admin/common/SearchInput';
import RequestTable from '../../components/requests/RequestTable';

export default function AllRequests() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'All';
  const workType = searchParams.get('workType') || 'All';
  const completionDate = searchParams.get('completionDate') || '';
  const deadlines = searchParams.get('deadlines') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestService.getAdminRequests({
        search,
        status,
        workType,
        completionDate,
        deadlines,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
      setRequests(data.requests || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toast.error(error.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  }, [search, status, workType, completionDate, deadlines, sortBy, sortOrder, page]);

  useEffect(() => {
    const timer = setTimeout(fetchRequests, 180);
    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(search) ||
    status !== 'All' ||
    workType !== 'All' ||
    Boolean(completionDate) ||
    Boolean(deadlines);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Work Management"
        title={
          deadlines === 'upcoming'
            ? 'Requests with Upcoming Deadlines'
            : status !== 'All'
              ? `${status} Requests`
              : workType !== 'All'
                ? `${workType} Requests`
                : 'All Client Work Requests'
        }
        description={`Showing ${requests.length} of ${pagination.total} matching client requests.`}
        actions={
          hasActiveFilters && (
            <Button variant="secondary" size="sm" onClick={clearAllFilters}>
              <X className="h-3.5 w-3.5" />
              Clear Filters
            </Button>
          )
        }
      />

      {/* Search, Filter & Sort Controls */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5">
        <SearchInput
          value={search}
          onChange={(val) => updateFilter('search', val)}
          placeholder="Search name, phone, reference ID..."
        />

        <select
          value={workType}
          onChange={(e) => updateFilter('workType', e.target.value)}
          aria-label="Filter by work type"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="All">All Work Types</option>
          {WORK_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => updateFilter('status', e.target.value)}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending (Waiting Review / Confirmation)</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <div className="relative flex items-center">
          <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="date"
            value={completionDate}
            onChange={(e) => updateFilter('completionDate', e.target.value)}
            aria-label="Filter by completion date"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {completionDate && (
            <button
              type="button"
              onClick={() => updateFilter('completionDate', '')}
              className="absolute right-2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              aria-label="Clear completion date filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [nextBy, nextOrder] = e.target.value.split(':');
            const next = new URLSearchParams(searchParams);
            next.set('sortBy', nextBy);
            next.set('sortOrder', nextOrder);
            next.delete('page');
            setSearchParams(next, { replace: true });
          }}
          aria-label="Sort requests"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="createdAt:desc">Newest Requests First</option>
          <option value="createdAt:asc">Oldest Requests First</option>
          <option value="preferredDeliveryDate:asc">Preferred Date (Soonest)</option>
          <option value="assignedDeliveryDate:asc">Assigned Date (Soonest)</option>
        </select>
      </div>

      {loading ? (
        <Loader label="Loading work requests..." />
      ) : (
        <>
          <RequestTable requests={requests} isAdmin basePath="/admin/requests" />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} items)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateFilter('page', pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateFilter('page', pagination.page + 1)}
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
