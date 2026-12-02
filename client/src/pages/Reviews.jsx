import { useCallback, useEffect, useState } from 'react';
import { PenSquare } from 'lucide-react';
import Navbar from '../components/homepage/Navbar';
import Footer from '../components/homepage/Footer';
import RatingSummaryCard from '../components/reviews/RatingSummaryCard';
import ReviewCard from '../components/reviews/ReviewCard';
import WriteReviewModal from '../components/reviews/WriteReviewModal';
import Loader from '../components/common/Loader';
import { reviewService } from '../services/reviewService';
import { WORK_TYPES } from '../utils/constants';

export default function Reviews() {
  const [summary, setSummary] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [filters, setFilters] = useState({
    rating: 'All',
    category: 'All',
    sort: 'newest',
  });
  const [pagination, setPagination] = useState({ page: 1, hasMore: false, total: 0 });

  useEffect(() => {
    document.title = 'Client Reviews & Ratings – WriteFlow';
    window.scrollTo({ top: 0 });
  }, []);

  const loadSummary = useCallback(async () => {
    try {
      const data = await reviewService.getReviewSummary();
      setSummary(data.summary);
    } catch {
      // ignore summary fetch error silently
    }
  }, []);

  const loadReviews = useCallback(
    async (targetPage = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const data = await reviewService.getReviews({
          rating: filters.rating,
          category: filters.category,
          sort: filters.sort,
          page: targetPage,
          limit: 6,
        });
        setReviews((prev) => (append ? [...prev, ...(data.reviews || [])] : data.reviews || []));
        setPagination(data.pagination || { page: 1, hasMore: false, total: 0 });
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadReviews(1, false);
  }, [loadReviews]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 antialiased">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E6DFD3] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
              Reviews &amp; Ratings
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Client Reviews &amp; Feedback
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Browse feedback across academic, research, technical, and article writing requests, or
              share your own experience with WriteFlow.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 self-start rounded-md bg-slate-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F] md:self-auto"
          >
            <PenSquare className="h-4 w-4" />
            Write a Review
          </button>
        </div>

        {/* Summary */}
        {summary && (
          <div className="mt-10">
            <RatingSummaryCard summary={summary} />
          </div>
        )}

        {/* Filter & Sort Bar */}
        <div className="mt-8 grid grid-cols-1 gap-3 rounded-md border border-[#DFD7CA] bg-white p-4 sm:grid-cols-3 lg:grid-cols-4">
          <select
            value={filters.rating}
            onChange={(e) => updateFilter('rating', e.target.value)}
            aria-label="Filter by star rating"
            className="rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="All">All Star Ratings</option>
            <option value="5">5 Stars Only</option>
            <option value="4">4 Stars Only</option>
            <option value="3">3 Stars Only</option>
            <option value="2">2 Stars Only</option>
            <option value="1">1 Star Only</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            aria-label="Filter by work category"
            className="rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="All">All Work Categories</option>
            {WORK_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            aria-label="Sort reviews"
            className="rounded-md border border-[#CFC5B4] bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="highest">Sort by: Highest Rated</option>
          </select>

          <div className="flex items-center justify-between px-2 text-xs font-medium text-slate-500 sm:col-span-3 lg:col-span-1 lg:justify-end">
            <span>
              Showing {reviews.length} of {pagination.total} reviews
            </span>
          </div>
        </div>

        {/* Review Cards */}
        <div className="mt-8">
          {loading ? (
            <Loader label="Loading reviews..." />
          ) : reviews.length === 0 ? (
            <div className="rounded-md border border-dashed border-[#CFC5B4] bg-white px-6 py-14 text-center">
              <p className="font-serif text-lg font-semibold text-slate-900">
                No reviews match these filters
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing a rating or category filter, or be the first to add one.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {reviews.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </div>

              {pagination.hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => loadReviews(pagination.page + 1, true)}
                    className="inline-flex items-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-6 py-3 text-sm font-medium text-slate-800 hover:bg-[#F3EFE8] disabled:opacity-50"
                  >
                    {loadingMore ? 'Loading...' : 'Load More Reviews'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
      <WriteReviewModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
