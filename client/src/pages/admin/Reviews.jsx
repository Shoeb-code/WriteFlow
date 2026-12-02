import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  MessageSquareText,
  Phone,
  Search,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { reviewService } from '../../services/reviewService';
import { toTelHref } from '../../utils/constants';
import { formatDate, formatDateTime } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import StarRatingDisplay from '../../components/reviews/StarRatingDisplay';

const STATUS_BADGE = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-700',
};

export default function AdminReviews() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalReviews: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    rejectedReviews: 0,
    averageRating: 0,
  });
  const [reviews, setReviews] = useState([]);
  const [demoReviews, setDemoReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    status: 'All',
    rating: 'All',
    page: 1,
  });

  const [selectedReview, setSelectedReview] = useState(null);
  const [actionId, setActionId] = useState('');
  const [showDemo, setShowDemo] = useState(false);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reviewService.getAdminReviews({
        search: filters.search,
        status: filters.status,
        rating: filters.rating,
        page: filters.page,
        limit: 10,
      });
      setStats(
        data.stats || {
          totalReviews: 0,
          pendingReviews: 0,
          approvedReviews: 0,
          rejectedReviews: 0,
          averageRating: 0,
        }
      );
      setReviews(data.reviews || []);
      setDemoReviews(data.demoReviews || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toast.error(error.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchReviews, 200);
    return () => clearTimeout(timer);
  }, [fetchReviews]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const handleApprove = async (reviewId) => {
    setActionId(reviewId);
    try {
      await reviewService.approveReview(reviewId);
      toast.success('Review approved and published');
      setSelectedReview(null);
      fetchReviews();
    } catch (error) {
      toast.error(error.message || 'Failed to approve review');
    } finally {
      setActionId('');
    }
  };

  const handleReject = async (reviewId) => {
    setActionId(reviewId);
    try {
      await reviewService.rejectReview(reviewId);
      toast.success('Review rejected');
      setSelectedReview(null);
      fetchReviews();
    } catch (error) {
      toast.error(error.message || 'Failed to reject review');
    } finally {
      setActionId('');
    }
  };

  const handleDelete = async (reviewId) => {
    setActionId(reviewId);
    try {
      await reviewService.deleteReview(reviewId);
      toast.success('Review deleted');
      setSelectedReview(null);
      fetchReviews();
    } catch (error) {
      toast.error(error.message || 'Failed to delete review');
    } finally {
      setActionId('');
    }
  };

  const statCards = [
    {
      label: 'Total Reviews',
      value: stats.totalReviews,
      icon: MessageSquareText,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Pending Reviews',
      value: stats.pendingReviews,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Approved Reviews',
      value: stats.approvedReviews,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected Reviews',
      value: stats.rejectedReviews,
      icon: XCircle,
      tone: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Average Rating',
      value: stats.averageRating ? `${stats.averageRating} / 5` : '—',
      icon: Star,
      tone: 'bg-amber-50 text-amber-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Reviews &amp; Ratings Moderation</h2>
          <p className="mt-1 text-sm text-slate-500">
            Approve genuine client reviews before they appear publicly. Client phone numbers are
            visible only to administrators.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDemo((prev) => !prev)}
          className="self-start rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:self-auto"
        >
          {showDemo
            ? `Hide Sample Demo Reviews (${demoReviews.length})`
            : `View Sample Demo Reviews (${demoReviews.length})`}
        </button>
      </div>

      {/* 5 Summary Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search by client name or review..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          aria-label="Filter reviews by status"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={filters.rating}
          onChange={(e) => updateFilter('rating', e.target.value)}
          aria-label="Filter reviews by rating"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="All">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      {/* Real Submitted Reviews Table */}
      {loading ? (
        <Loader label="Loading submitted reviews..." />
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-800">No client reviews found</p>
          <p className="mt-1 text-sm text-slate-500">
            Submitted reviews from the public website will appear here for moderation.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5 whitespace-nowrap">Client Name</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Phone Number</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Work Category</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Rating</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Review</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Date</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {reviews.map((review) => (
                    <tr key={review._id} className="transition-colors hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                        {review.clientName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                        {review.phoneNumber ? (
                          <a
                            href={toTelHref(review.phoneNumber)}
                            className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            {review.phoneNumber}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {review.workCategory}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StarRatingDisplay rating={review.rating} size="sm" />
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[240px] truncate font-medium text-slate-900">
                          {review.title}
                        </p>
                        <p className="max-w-[240px] truncate text-xs text-slate-500">
                          {review.comment}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(review.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            STATUS_BADGE[review.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {review.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedReview(review)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          {review.status !== 'Approved' && (
                            <button
                              type="button"
                              disabled={actionId === review._id}
                              onClick={() => handleApprove(review._id)}
                              className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          {review.status !== 'Rejected' && (
                            <button
                              type="button"
                              disabled={actionId === review._id}
                              onClick={() => handleReject(review._id)}
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} reviews)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateFilter('page', pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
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

      {/* Clearly Distinguished Sample Demo Reviews Reference Panel */}
      {showDemo && (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Illustrative Sample Reviews (Demo Reference Only)
              </h3>
              <p className="text-xs text-slate-500">
                Shown separately from production MongoDB submissions and labeled as sample reviews on
                the public site.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {demoReviews.map((demo) => (
              <div
                key={demo._id}
                className="rounded-lg border border-slate-200 bg-white p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{demo.clientName}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                    Demo · {demo.workCategory}
                  </span>
                </div>
                <StarRatingDisplay rating={demo.rating} size="sm" className="mt-1.5" />
                <p className="mt-1.5 font-medium text-slate-800">{demo.title}</p>
                <p className="mt-1 text-slate-600">{demo.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Review Details & Moderation Modal */}
      <Modal
        isOpen={Boolean(selectedReview)}
        onClose={() => setSelectedReview(null)}
        title="Review Details"
        description={
          selectedReview
            ? `Submitted by ${selectedReview.clientName} on ${formatDateTime(selectedReview.createdAt)}`
            : ''
        }
        size="lg"
      >
        {selectedReview && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-400">Client Name</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selectedReview.clientName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Phone Number (Admin Only)</p>
                <p className="mt-0.5 font-medium text-blue-600">
                  {selectedReview.phoneNumber ? (
                    <a href={toTelHref(selectedReview.phoneNumber)}>
                      {selectedReview.phoneNumber}
                    </a>
                  ) : (
                    '—'
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Work Category &amp; Status</p>
                <p className="mt-0.5 font-medium text-slate-800">
                  {selectedReview.workCategory} · {selectedReview.status}
                </p>
              </div>
            </div>

            <div>
              <StarRatingDisplay rating={selectedReview.rating} size="md" />
              <h4 className="mt-2 text-base font-bold text-slate-900">{selectedReview.title}</h4>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {selectedReview.comment}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="danger"
                size="sm"
                loading={actionId === selectedReview._id}
                onClick={() => handleDelete(selectedReview._id)}
              >
                <Trash2 className="h-4 w-4" />
                Delete Review
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                {selectedReview.status !== 'Rejected' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={actionId === selectedReview._id}
                    onClick={() => handleReject(selectedReview._id)}
                  >
                    <XCircle className="h-4 w-4 text-rose-600" />
                    Reject
                  </Button>
                )}
                {selectedReview.status !== 'Approved' && (
                  <Button
                    variant="success"
                    size="sm"
                    loading={actionId === selectedReview._id}
                    onClick={() => handleApprove(selectedReview._id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Review
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
