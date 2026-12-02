import { Star } from 'lucide-react';

export default function StarRatingDisplay({ rating = 5, size = 'sm', className = '' }) {
  const filledCount = Math.round(Number(rating) || 0);
  const sizeClass = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className}`}
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= filledCount;
        return (
          <Star
            key={star}
            className={`${sizeClass} ${
              isFilled ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300'
            }`}
          />
        );
      })}
    </div>
  );
}
