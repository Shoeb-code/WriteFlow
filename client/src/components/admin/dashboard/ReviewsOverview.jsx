import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import StarRatingDisplay from '../../reviews/StarRatingDisplay';
import { formatDate } from '../../../utils/formatDate';

export default function ReviewsOverview({ reviews = {} }) {
  const {
    averageRating = 0,
    totalApproved = 0,
    pendingReviews = 0,
    recentReviews = [],
  } = reviews;

  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Reviews Overview</h3>
          <p className="text-xs text-slate-500">
            Real client submissions only (sample reviews excluded)
          </p>
        </div>
        <Link
          to="/admin/reviews"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          View All Reviews
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50 p-3">
          <p className="flex items-center justify-center gap-1 text-lg font-bold text-slate-900">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {averageRating ? averageRating.toFixed(1) : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Avg Rating</p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-emerald-50/50 p-3">
          <p className="text-lg font-bold text-emerald-700">{totalApproved}</p>
          <p className="mt-0.5 text-[11px] text-emerald-700">Approved</p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-amber-50/50 p-3">
          <p className="text-lg font-bold text-amber-700">{pendingReviews}</p>
          <p className="mt-0.5 text-[11px] text-amber-700">Pending</p>
        </div>
      </div>

      {recentReviews.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-slate-600">No client reviews submitted yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Client reviews submitted on /reviews will appear here for approval.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {recentReviews.map((rev) => (
            <li key={rev._id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">{rev.clientName}</span>
                <StarRatingDisplay rating={rev.rating} size="sm" />
              </div>
              <p className="mt-1 truncate text-xs font-medium text-slate-700">{rev.title}</p>
              <p className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                <span>{rev.workCategory}</span>
                <span>
                  {rev.status} · {formatDate(rev.createdAt)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
