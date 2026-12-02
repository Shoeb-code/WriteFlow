import StarRatingDisplay from './StarRatingDisplay';

export default function RatingSummaryCard({ summary }) {
  const average = Number(summary?.averageRating || 0).toFixed(1);
  const total = Number(summary?.totalReviews || 0);
  const distribution = summary?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  return (
    <div className="rounded-md border border-[#DFD7CA] bg-white p-6 shadow-xs sm:p-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
        {/* Left Average Score */}
        <div className="flex flex-col items-start md:col-span-5 md:border-r md:border-[#E6DFD3] md:pr-8">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-5xl font-semibold tracking-tight text-slate-900">
              {average}
            </span>
            <span className="text-lg font-medium text-slate-400">/ 5</span>
          </div>

          <StarRatingDisplay rating={Number(average)} size="lg" className="mt-3" />

          <p className="mt-2.5 text-sm font-medium text-slate-700">
            Based on {total} {total === 1 ? 'review' : 'reviews'}
          </p>

          {summary?.includesDemoReviews && (
            <p className="mt-2 rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-2.5 py-1 text-[11px] text-slate-600">
              Includes illustrative sample reviews alongside approved submissions.
            </p>
          )}
        </div>

        {/* Right 5 -> 1 Distribution Bars */}
        <div className="space-y-2.5 md:col-span-7">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = Number(distribution[star] || 0);
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;

            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-12 shrink-0 font-medium text-slate-700">
                  {star} {star === 1 ? 'star' : 'stars'}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EFEAE1]">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right font-mono text-slate-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
