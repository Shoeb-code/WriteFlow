import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PenSquare } from 'lucide-react';
import { reviewService } from '../../services/reviewService';
import RatingSummaryCard from '../reviews/RatingSummaryCard';
import ReviewCard from '../reviews/ReviewCard';
import WriteReviewModal from '../reviews/WriteReviewModal';
import Reveal from './Reveal';

const FALLBACK_SUMMARY = {
  averageRating: 4.6,
  totalReviews: 8,
  distribution: { 5: 5, 4: 3, 3: 0, 2: 0, 1: 0 },
  includesDemoReviews: true,
};

export default function ReviewsSection() {
  const [summary, setSummary] = useState(FALLBACK_SUMMARY);
  const [reviews, setReviews] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [summaryData, listData] = await Promise.all([
          reviewService.getReviewSummary(),
          reviewService.getReviews({ limit: 6, sort: 'newest' }),
        ]);
        if (!active) return;
        if (summaryData?.summary) setSummary(summaryData.summary);
        if (listData?.reviews) setReviews(listData.reviews);
      } catch {
        // Keep clean fallback if API is unreachable
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-20 border-b border-[#E6DFD3] bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          {/* Section Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-[#DFD7CA] pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
                Client Feedback &amp; Ratings
              </p>
              <h2
                id="reviews-heading"
                className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                What Our Clients Say
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Every project is different. Here&apos;s what clients think about their experience
                with WriteFlow.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E3A5F]"
              >
                <PenSquare className="h-4 w-4" />
                Write a Review
              </button>
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-[#F3EFE8]"
              >
                View All Reviews
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Rating Summary */}
          <div className="mt-10">
            <RatingSummaryCard summary={summary} />
          </div>

          {/* Review Cards Grid */}
          {reviews.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <ReviewCard key={review._id} review={review} />
              ))}
            </div>
          )}
        </Reveal>
      </div>

      <WriteReviewModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}
