import Review from '../models/Review.model.js';
import ApiError from '../utils/ApiError.js';
import { normalizeIndianPhone } from '../utils/constants.js';
import { DEMO_REVIEWS } from '../utils/demoReviews.js';

function computeSummaryFromList(reviews) {
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const r of reviews) {
    const score = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
    distribution[score] += 1;
    sum += score;
  }

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 ? Math.round((sum / totalReviews) * 10) / 10 : 0;

  return {
    averageRating,
    totalReviews,
    distribution,
  };
}

function toPublicReview(doc) {
  const obj = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc };
  delete obj.phoneNumber;
  delete obj.moderatedBy;
  return obj;
}

export async function createPublicReview(payload) {
  const normalizedPhone = normalizeIndianPhone(payload.phoneNumber);
  if (!normalizedPhone) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number.');
  }

  // Always enforce status: 'Pending' and isDemo: false server-side
  const review = await Review.create({
    clientName: payload.clientName,
    phoneNumber: normalizedPhone,
    workCategory: payload.workCategory,
    rating: payload.rating,
    title: payload.title,
    comment: payload.comment,
    status: 'Pending',
    isDemo: false,
  });

  return toPublicReview(review);
}

export async function getPublicReviewsSummary() {
  const approvedReal = await Review.find({ status: 'Approved', isDemo: false })
    .select('rating isDemo')
    .lean();

  const combined = [...approvedReal, ...DEMO_REVIEWS];
  const summary = computeSummaryFromList(combined);

  return {
    ...summary,
    approvedRealCount: approvedReal.length,
    demoCount: DEMO_REVIEWS.length,
    includesDemoReviews: true,
  };
}

export async function getPublicReviews({ query = {} }) {
  const {
    rating,
    category,
    sort = 'newest',
    page = 1,
    limit = 6,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(24, Math.max(1, Number(limit) || 6));

  const realDocs = await Review.find({ status: 'Approved', isDemo: false })
    .sort({ createdAt: -1 })
    .lean();

  let combined = [...realDocs.map(toPublicReview), ...DEMO_REVIEWS];

  if (rating && rating !== 'All') {
    const ratingNum = Number(rating);
    if (ratingNum >= 1 && ratingNum <= 5) {
      combined = combined.filter((item) => item.rating === ratingNum);
    }
  }

  if (category && category !== 'All') {
    combined = combined.filter((item) => item.workCategory === category);
  }

  if (sort === 'highest') {
    combined.sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  } else {
    combined.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const total = combined.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const start = (pageNum - 1) * limitNum;
  const paginated = combined.slice(start, start + limitNum);

  return {
    reviews: paginated,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasMore: pageNum < totalPages,
    },
  };
}

export async function getAdminReviews({ query = {} }) {
  const {
    search,
    status,
    rating,
    category,
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = { isDemo: false };
  if (status && status !== 'All') filter.status = status;
  if (category && category !== 'All') filter.workCategory = category;
  if (rating && rating !== 'All') {
    const r = Number(rating);
    if (r >= 1 && r <= 5) filter.rating = r;
  }
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ clientName: regex }, { title: regex }, { comment: regex }];
  }

  const [reviews, total, allReal] = await Promise.all([
    Review.find(filter)
      .select('+phoneNumber')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('moderatedBy', 'name role'),
    Review.countDocuments(filter),
    Review.find({ isDemo: false }).select('status rating').lean(),
  ]);

  const approvedReal = allReal.filter((r) => r.status === 'Approved');
  const avgReal =
    approvedReal.length > 0
      ? Math.round(
          (approvedReal.reduce((acc, r) => acc + r.rating, 0) / approvedReal.length) * 10
        ) / 10
      : 0;

  return {
    stats: {
      totalReviews: allReal.length,
      pendingReviews: allReal.filter((r) => r.status === 'Pending').length,
      approvedReviews: approvedReal.length,
      rejectedReviews: allReal.filter((r) => r.status === 'Rejected').length,
      averageRating: avgReal,
    },
    reviews,
    demoReviews: DEMO_REVIEWS,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}

export async function moderateReview({ reviewId, adminUser, status }) {
  const review = await Review.findById(reviewId).select('+phoneNumber');
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  review.status = status;
  review.moderatedBy = adminUser._id;
  review.moderatedAt = new Date();
  await review.save();

  return review;
}

export async function deleteReviewById({ reviewId }) {
  const review = await Review.findByIdAndDelete(reviewId);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }
  return { deletedId: reviewId };
}
