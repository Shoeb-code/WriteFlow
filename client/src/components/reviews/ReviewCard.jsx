import StarRatingDisplay from './StarRatingDisplay';
import { formatDate } from '../../utils/formatDate';

export default function ReviewCard({ review }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-md border border-[#DFD7CA] bg-white p-6 transition-all duration-200 hover:border-slate-400 hover:shadow-sm">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StarRatingDisplay rating={review.rating} size="sm" />
          <span className="rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
            {review.workCategory}
          </span>
        </div>

        {review.title && (
          <h3 className="mt-4 font-serif text-lg font-semibold leading-snug text-slate-900">
            {review.title}
          </h3>
        )}

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{review.comment}</p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#F0ECE4] pt-4 text-xs">
        <div>
          <p className="font-semibold text-slate-900">{review.clientName}</p>
          <p className="text-slate-400">{formatDate(review.createdAt)}</p>
        </div>

        {review.isDemo && (
          <span className="rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Sample Review
          </span>
        )}
      </div>
    </article>
  );
}
