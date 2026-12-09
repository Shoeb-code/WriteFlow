import crypto from 'crypto';
import mongoose from 'mongoose';
import Request from '../models/Request.model.js';
import Counter from '../models/Counter.model.js';
import Message from '../models/Message.model.js';
import Review from '../models/Review.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { generateRequestId } from '../utils/generateRequestId.js';
import {
  normalizeIndianPhone,
  USER_ROLES,
  WORDS_PER_PAGE,
  WORK_TYPES,
} from '../utils/constants.js';
import { deleteStoredFile } from '../middleware/upload.middleware.js';
import notificationService from './notification.service.js';
import { resolveActivePublishedPlan } from './pricing.service.js';
import {
  consumeEmailVerificationToken,
  consumeOtpVerificationToken,
  normalizeEmailAddress,
} from './otp.service.js';

const PENDING_STATUS_GROUP = [
  'Pending',
  'Under Review',
  'Awaiting Client Confirmation',
  'Awaiting Client Response',
];

function hashTrackingToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function maskPhone(phone = '') {
  if (!phone || phone.length < 4) return '******';
  return `${phone.slice(0, 4)} ******${phone.slice(-4)}`;
}

function getDeadlineBadgeInfo(dateValue) {
  if (!dateValue) return { key: 'upcoming', label: 'Upcoming' };
  const target = new Date(dateValue);
  const now = new Date();

  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate()
  );

  const diffDays = Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { key: 'overdue', label: 'Overdue' };
  if (diffDays === 0) return { key: 'today', label: 'Due Today' };
  if (diffDays === 1) return { key: 'tomorrow', label: 'Due Tomorrow' };
  if (diffDays <= 7) return { key: 'week', label: 'Due This Week' };
  return { key: 'upcoming', label: 'Upcoming' };
}

async function createUniqueReferenceId() {
  const year = new Date().getFullYear();
  const counterKey = `work_request_${year}`;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const counter = await Counter.findOneAndUpdate(
      { key: counterKey },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const candidate = generateRequestId(counter.seq);
    const exists = await Request.exists({
      $or: [{ requestId: candidate }, { referenceId: candidate }],
    });
    if (!exists) {
      return candidate;
    }
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const fallback = generateRequestId();
    const exists = await Request.exists({
      $or: [{ requestId: fallback }, { referenceId: fallback }],
    });
    if (!exists) {
      return fallback;
    }
  }

  throw new ApiError(500, 'Could not generate a unique reference ID. Please try again.');
}

export async function findRequestByIdentifier(identifier, { includeAdminNotes = false } = {}) {
  const query = mongoose.Types.ObjectId.isValid(identifier)
    ? { $or: [{ _id: identifier }, { requestId: identifier }, { referenceId: identifier }] }
    : { $or: [{ requestId: identifier }, { referenceId: identifier }] };

  const dbQuery = Request.findOne(query)
    .populate('client', 'name email phone role isActive createdAt')
    .populate('statusHistory.changedBy', 'name email role');

  if (includeAdminNotes) {
    dbQuery.select('+adminNotes');
  }

  const request = await dbQuery;

  if (!request) {
    throw new ApiError(404, 'Writing request not found.');
  }
  return request;
}

export function assertRequestAccess(request, user) {
  if (user.role === USER_ROLES.ADMIN) {
    return;
  }
  const clientId = request.client?._id?.toString() || request.client?.toString();
  if (!clientId || clientId !== user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to access this writing request.');
  }
}

async function attachUnreadCounts(requests, userId, isAdmin = false) {
  if (!requests.length) return [];
  const requestIds = requests.map((r) => r._id);

  let matchStage;
  if (isAdmin) {
    const adminUsers = await User.find({ role: USER_ROLES.ADMIN }).select('_id');
    const adminIds = adminUsers.map((a) => a._id);
    matchStage = {
      request: { $in: requestIds },
      receiver: { $in: adminIds },
      isRead: false,
    };
  } else {
    matchStage = {
      request: { $in: requestIds },
      receiver: new mongoose.Types.ObjectId(userId),
      isRead: false,
    };
  }

  const unreadAgg = await Message.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$request',
        count: { $sum: 1 },
      },
    },
  ]);

  const unreadMap = new Map(unreadAgg.map((item) => [item._id.toString(), item.count]));

  return requests.map((reqDoc) => {
    const obj = typeof reqDoc.toJSON === 'function' ? reqDoc.toJSON() : reqDoc;
    return {
      ...obj,
      unreadCount: unreadMap.get(obj._id.toString()) || 0,
    };
  });
}

export async function createWritingRequest({ clientUser = null, payload, attachments = [] }) {
  if (payload.submissionKey) {
    const existing = await Request.findOne({ submissionKey: payload.submissionKey });
    if (existing) {
      throw new ApiError(
        409,
        `This work request was already submitted (Reference: ${existing.referenceId || existing.requestId}).`
      );
    }
  }

  const normalizedPhone = normalizeIndianPhone(payload.phone);
  if (!normalizedPhone) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number.');
  }

  let normalizedWhatsapp = '';
  if (payload.whatsappNumber && payload.whatsappNumber.trim()) {
    normalizedWhatsapp = normalizeIndianPhone(payload.whatsappNumber);
    if (!normalizedWhatsapp) {
      throw new ApiError(400, 'Please enter a valid 10-digit Indian WhatsApp number.');
    }
  }

  let emailVerificationResult = {
    email: normalizeEmailAddress(payload.email) || '',
    emailVerified: false,
    emailVerifiedAt: null,
  };

  if (payload.emailVerificationToken && payload.emailVerificationToken.trim()) {
    const consumed = await consumeEmailVerificationToken({
      email: payload.email,
      token: payload.emailVerificationToken.trim(),
    });
    emailVerificationResult = {
      email: normalizeEmailAddress(payload.email) || '',
      ...consumed,
    };
  } else if (!clientUser) {
    throw new ApiError(
      400,
      'Please verify your email address with OTP before submitting your request.'
    );
  }

  let otpVerificationResult = { phoneVerified: false, phoneVerifiedAt: null };
  if (payload.otpVerificationToken && payload.otpVerificationToken.trim()) {
    otpVerificationResult = await consumeOtpVerificationToken({
      phone: normalizedPhone,
      token: payload.otpVerificationToken.trim(),
    });
  }

  const rawDate = payload.preferredCompletionDate || payload.preferredDeliveryDate;
  const preferredDate = new Date(rawDate);
  if (Number.isNaN(preferredDate.getTime())) {
    throw new ApiError(400, 'Invalid preferred completion date.');
  }

  const resolvedPages =
    payload.numberOfPages ||
    payload.pages ||
    Math.max(1, Math.ceil((Number(payload.wordCount) || WORDS_PER_PAGE) / WORDS_PER_PAGE));

  const resolvedWords = Number(payload.wordCount) || resolvedPages * WORDS_PER_PAGE;

  const safePages = Math.max(1, Math.min(2000, Math.floor(Number(resolvedPages) || 1)));
  const resolvedPlan = await resolveActivePublishedPlan(payload.pricingPlan || 'Standard');
  const estimatedAmount = Math.round(safePages * resolvedPlan.pricePerPage * 100) / 100;

  const quote = {
    pricingPlan: resolvedPlan.name,
    planId: resolvedPlan.planId,
    planSlug: resolvedPlan.slug,
    pricePerPage: resolvedPlan.pricePerPage,
    pages: safePages,
    estimatedPrice: estimatedAmount,
  };

  const referenceId = await createUniqueReferenceId();
  const trackingToken = crypto.randomBytes(24).toString('hex');
  const trackingTokenHash = hashTrackingToken(trackingToken);

  const resolvedTitle =
    (payload.topic || payload.title || '').trim() ||
    [
      payload.workType === 'Other' && payload.customWorkType
        ? payload.customWorkType
        : payload.workType,
      payload.subject,
    ]
      .filter(Boolean)
      .join(' – ') ||
    `${payload.workType} Request`;

  const created = await Request.create({
    requestId: referenceId,
    referenceId,
    trackingTokenHash,
    ...(payload.submissionKey ? { submissionKey: payload.submissionKey } : {}),
    client: clientUser?._id || null,
    clientInfo: {
      name: payload.name.trim(),
      email: emailVerificationResult.email,
      emailVerified: emailVerificationResult.emailVerified,
      emailVerifiedAt: emailVerificationResult.emailVerifiedAt,
      phone: normalizedPhone,
      whatsappNumber: normalizedWhatsapp,
      preferredContactMethod: payload.preferredContactMethod?.trim() || 'Call or WhatsApp',
      bestTimeToContact: payload.bestTimeToContact?.trim() || 'Anytime',
      phoneVerified: otpVerificationResult.phoneVerified,
      phoneVerifiedAt: otpVerificationResult.phoneVerifiedAt,
    },
    workDetails: {
      workType: payload.workType,
      customWorkType: payload.customWorkType || '',
      subject: payload.subject || '',
      course: payload.course || '',
      institution: payload.institution || '',
      semester: payload.semester || '',
      topic: payload.topic || resolvedTitle,
      numberOfPages: quote.pages,
      numberOfSubjects: payload.numberOfSubjects || null,
      numberOfExperiments: payload.numberOfExperiments || null,
      notebookType: payload.notebookType || '',
      workFormat: payload.workFormat || 'Typed',
      language: payload.language || 'English',
      description: payload.description,
      additionalInstructions: payload.additionalInstructions || '',
    },
    title: resolvedTitle,
    category: payload.workType,
    description: payload.description,
    wordCount: resolvedWords,
    pages: quote.pages,
    pricingPlan: quote.pricingPlan,
    estimatedPrice: quote.estimatedPrice,
    pricing: {
      plan: quote.pricingPlan,
      planId: quote.planId,
      planSlug: quote.planSlug,
      pricePerPage: quote.pricePerPage,
      estimatedAmount: quote.estimatedPrice,
      finalAmount: null,
    },
    attachments,
    preferredDeliveryDate: preferredDate,
    preferredCompletionDate: preferredDate,
    deadlineNotes: payload.deadlineNotes || '',
    additionalInstructions: payload.additionalInstructions || '',
    status: 'New',
    statusHistory: [
      {
        status: 'New',
        changedBy: clientUser?._id || null,
        changedByLabel: clientUser ? clientUser.name : `${payload.name.trim()} (Client)`,
        note: `Work request submitted (${payload.workType} · ${quote.pages} page${quote.pages > 1 ? 's' : ''} · ${quote.pricingPlan}).`,
        changedAt: new Date(),
      },
    ],
  });

  const populated = await Request.findById(created._id)
    .populate('client', 'name email phone createdAt')
    .populate('statusHistory.changedBy', 'name role');

  return {
    request: populated,
    referenceId,
    trackingToken,
  };
}

export async function getPublicRequestByReference({ referenceId, trackingToken }) {
  if (!trackingToken || !String(trackingToken).trim()) {
    throw new ApiError(403, 'A valid tracking token is required to view request status.');
  }

  const request = await Request.findOne({
    $or: [{ referenceId }, { requestId: referenceId }],
  }).select('+trackingTokenHash');

  if (!request || !request.trackingTokenHash) {
    throw new ApiError(404, 'Writing request not found.');
  }

  const providedHash = Buffer.from(hashTrackingToken(String(trackingToken).trim()), 'utf8');
  const storedHash = Buffer.from(request.trackingTokenHash, 'utf8');

  if (providedHash.length !== storedHash.length || !crypto.timingSafeEqual(providedHash, storedHash)) {
    throw new ApiError(403, 'Invalid tracking token for this reference number.');
  }

  return {
    referenceId: request.referenceId || request.requestId,
    status: request.status,
    workType: request.workDetails?.workType || request.category,
    topic: request.workDetails?.topic || request.title,
    subject: request.workDetails?.subject || '',
    pages: request.pages,
    preferredCompletionDate: request.preferredCompletionDate || request.preferredDeliveryDate,
    assignedCompletionDate: request.assignedCompletionDate || request.assignedDeliveryDate,
    pricing: {
      plan: request.pricing?.plan || request.pricingPlan,
      estimatedAmount: request.pricing?.estimatedAmount ?? request.estimatedPrice,
      finalAmount: request.pricing?.finalAmount ?? null,
    },
    clientMasked: {
      name: request.clientInfo?.name || '',
      phone: maskPhone(request.clientInfo?.phone || ''),
    },
    statusHistory: (request.statusHistory || []).map((entry) => ({
      status: entry.status,
      note: entry.note,
      changedAt: entry.changedAt,
    })),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

export async function getClientRequests({ clientId, query }) {
  const { status, category, search, sort = 'newest', page = 1, limit = 10 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = { client: clientId };
  if (status && status !== 'All') filter.status = status;
  if (category && category !== 'All') filter.category = category;
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ requestId: regex }, { referenceId: regex }, { title: regex }, { category: regex }];
  }

  const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const [requests, total, allClientRequests, latestAdminMessages] = await Promise.all([
    Request.find(filter)
      .sort(sortOrder)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Request.countDocuments(filter),
    Request.find({ client: clientId }).select('status'),
    Message.find({ receiver: clientId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('sender', 'name role')
      .populate('request', 'requestId title'),
  ]);

  const enrichedRequests = await attachUnreadCounts(requests, clientId, false);

  const summary = {
    totalRequests: allClientRequests.length,
    pendingRequests: allClientRequests.filter((r) => PENDING_STATUS_GROUP.includes(r.status)).length,
    inProgressRequests: allClientRequests.filter((r) =>
      ['Accepted', 'In Progress'].includes(r.status)
    ).length,
    completedRequests: allClientRequests.filter((r) => r.status === 'Completed').length,
  };

  return {
    requests: enrichedRequests,
    summary,
    recentMessages: latestAdminMessages,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}

function resolveTrendWindow(trendRange = '30d') {
  const now = new Date();
  if (trendRange === '7d') {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return { start, format: '%Y-%m-%d', range: '7d' };
  }
  if (trendRange === '90d') {
    const start = new Date(now);
    start.setDate(start.getDate() - 89);
    start.setHours(0, 0, 0, 0);
    return { start, format: '%Y-%m-%d', range: '90d' };
  }
  if (trendRange === 'year') {
    const start = new Date(now.getFullYear(), 0, 1);
    return { start, format: '%Y-%m', range: 'year' };
  }
  const start = new Date(now);
  start.setDate(start.getDate() - 29);
  start.setHours(0, 0, 0, 0);
  return { start, format: '%Y-%m-%d', range: '30d' };
}

export async function getAdminDashboardStats(adminId, trendRange = '30d') {
  const { start: trendStart, format: trendFormat, range: resolvedRange } =
    resolveTrendWindow(trendRange);

  const adminUsers = await User.find({ role: USER_ROLES.ADMIN }).select('_id');
  const adminIds = adminUsers.map((a) => a._id);

  const [
    totalRequests,
    newRequests,
    pendingRequests,
    inProgressRequests,
    completedRequests,
    rejectedRequests,
    upcomingDeadlinesCount,
    statusAgg,
    trendsAgg,
    categoryAgg,
    workloadAgg,
    recentRequestsRaw,
    upcomingDeadlinesRaw,
    recentClientsAgg,
    requestActivityAgg,
    realReviewsAll,
    recentRealReviews,
    unreadMessagesCount,
  ] = await Promise.all([
    Request.countDocuments(),
    Request.countDocuments({ status: 'New' }),
    Request.countDocuments({ status: { $in: PENDING_STATUS_GROUP } }),
    Request.countDocuments({ status: 'In Progress' }),
    Request.countDocuments({ status: 'Completed' }),
    Request.countDocuments({ status: 'Rejected' }),
    Request.countDocuments({
      status: { $nin: ['Completed', 'Rejected'] },
      $or: [
        { assignedCompletionDate: { $ne: null } },
        { assignedDeliveryDate: { $ne: null } },
      ],
    }),
    Request.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Request.aggregate([
      { $match: { createdAt: { $gte: trendStart } } },
      {
        $group: {
          _id: { $dateToString: { format: trendFormat, date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Request.aggregate([
      {
        $group: {
          _id: { $ifNull: ['$workDetails.workType', '$category'] },
          count: { $sum: 1 },
        },
      },
    ]),
    Request.aggregate([
      {
        $project: {
          pages: { $ifNull: ['$workDetails.numberOfPages', { $ifNull: ['$pages', 1] }] },
          status: '$status',
          estimatedAmount: {
            $ifNull: ['$pricing.estimatedAmount', { $ifNull: ['$estimatedPrice', 0] }],
          },
          finalAmount: '$pricing.finalAmount',
        },
      },
      {
        $group: {
          _id: null,
          totalPages: { $sum: '$pages' },
          pagesInProgress: {
            $sum: {
              $cond: [{ $in: ['$status', ['Accepted', 'In Progress']] }, '$pages', 0],
            },
          },
          pagesCompleted: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$pages', 0] },
          },
          estimatedValue: { $sum: '$estimatedAmount' },
          confirmedValue: {
            $sum: { $ifNull: ['$finalAmount', 0] },
          },
        },
      },
    ]),
    Request.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('client', 'name phone'),
    Request.find({
      status: { $nin: ['Completed', 'Rejected'] },
      $or: [
        { assignedCompletionDate: { $ne: null } },
        { assignedDeliveryDate: { $ne: null } },
      ],
    })
      .sort({ assignedDeliveryDate: 1, assignedCompletionDate: 1 })
      .limit(10)
      .populate('client', 'name phone'),
    Request.aggregate([
      {
        $match: {
          'clientInfo.phone': { $exists: true, $ne: '' },
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$clientInfo.phone',
          name: { $first: '$clientInfo.name' },
          phone: { $first: '$clientInfo.phone' },
          whatsappNumber: { $first: '$clientInfo.whatsappNumber' },
          totalRequests: { $sum: 1 },
          latestRequestDate: { $first: '$createdAt' },
          latestWorkCategory: {
            $first: { $ifNull: ['$workDetails.workType', '$category'] },
          },
          latestReferenceId: {
            $first: { $ifNull: ['$referenceId', '$requestId'] },
          },
        },
      },
      { $sort: { latestRequestDate: -1 } },
      { $limit: 8 },
    ]),
    Request.aggregate([
      { $unwind: '$statusHistory' },
      { $sort: { 'statusHistory.changedAt': -1 } },
      { $limit: 12 },
      {
        $lookup: {
          from: 'users',
          localField: 'statusHistory.changedBy',
          foreignField: '_id',
          as: 'actorDoc',
        },
      },
      {
        $project: {
          referenceId: { $ifNull: ['$referenceId', '$requestId'] },
          status: '$statusHistory.status',
          note: '$statusHistory.note',
          changedAt: '$statusHistory.changedAt',
          actorLabel: {
            $ifNull: [
              { $arrayElemAt: ['$actorDoc.name', 0] },
              { $ifNull: ['$statusHistory.changedByLabel', 'System'] },
            ],
          },
        },
      },
    ]),
    Review.find({ isDemo: false }).select('status rating').lean(),
    Review.find({ isDemo: false })
      .sort({ createdAt: -1 })
      .limit(4)
      .select('clientName workCategory rating title comment status createdAt moderatedAt')
      .lean(),
    Message.countDocuments({ receiver: { $in: adminIds }, isRead: false }),
  ]);

  const recentRequests = await attachUnreadCounts(recentRequestsRaw, adminId, true);

  // Build canonical status breakdown
  const statusMap = new Map(statusAgg.map((s) => [s._id, s.count]));
  const statusBreakdown = [
    { status: 'New', count: statusMap.get('New') || 0 },
    { status: 'Under Review', count: statusMap.get('Under Review') || 0 },
    {
      status: 'Awaiting Client Confirmation',
      count:
        (statusMap.get('Awaiting Client Confirmation') || 0) +
        (statusMap.get('Awaiting Client Response') || 0),
    },
    { status: 'Accepted', count: statusMap.get('Accepted') || 0 },
    { status: 'In Progress', count: statusMap.get('In Progress') || 0 },
    { status: 'Completed', count: statusMap.get('Completed') || 0 },
    { status: 'Rejected', count: statusMap.get('Rejected') || 0 },
  ];
  const legacyPendingCount = statusMap.get('Pending') || 0;
  if (legacyPendingCount > 0) {
    statusBreakdown[0].count += legacyPendingCount;
  }

  // Build Work Categories breakdown across all 9 canonical categories
  const catMap = new Map(categoryAgg.map((c) => [c._id, c.count]));
  const workCategories = WORK_TYPES.map((categoryName) => {
    const count = catMap.get(categoryName) || 0;
    const percentage = totalRequests > 0 ? Math.round((count / totalRequests) * 100) : 0;
    return {
      category: categoryName,
      count,
      percentage,
    };
  });

  // Format upcoming deadlines with urgency badge
  const upcomingDeadlines = upcomingDeadlinesRaw.map((doc) => {
    const assignedDate = doc.assignedCompletionDate || doc.assignedDeliveryDate;
    return {
      _id: doc._id,
      referenceId: doc.referenceId || doc.requestId,
      clientName: doc.clientInfo?.name || doc.client?.name || 'Client',
      phone: doc.clientInfo?.phone || doc.client?.phone || '',
      workCategory: doc.workDetails?.workType || doc.category,
      pages: doc.workDetails?.numberOfPages || doc.pages || 1,
      assignedCompletionDate: assignedDate,
      status: doc.status,
      deadlineIndicator: getDeadlineBadgeInfo(assignedDate),
    };
  });

  // Workload summary
  const w = workloadAgg[0] || {
    totalPages: 0,
    pagesInProgress: 0,
    pagesCompleted: 0,
    estimatedValue: 0,
    confirmedValue: 0,
  };

  // Reviews summary (real MongoDB submissions only — never mixed with demo reviews)
  const approvedReviews = realReviewsAll.filter((r) => r.status === 'Approved');
  const pendingReviewsCount = realReviewsAll.filter((r) => r.status === 'Pending').length;
  const averageRealRating =
    approvedReviews.length > 0
      ? Math.round(
          (approvedReviews.reduce((acc, r) => acc + r.rating, 0) / approvedReviews.length) * 10
        ) / 10
      : 0;

  // Merge real request status history + real review activity chronologically
  const reviewActivities = recentRealReviews.map((rev) => ({
    id: `rev-${rev._id}`,
    type: rev.status === 'Approved' ? 'review_approved' : 'review_submitted',
    description:
      rev.status === 'Approved'
        ? `Review approved (${rev.rating}★ · ${rev.workCategory}) from ${rev.clientName}`
        : `New review submitted (${rev.rating}★ · ${rev.workCategory}) by ${rev.clientName}`,
    referenceId: null,
    timestamp: rev.moderatedAt || rev.createdAt,
    actor: rev.status === 'Approved' ? 'Admin' : rev.clientName,
  }));

  const requestActivities = requestActivityAgg.map((act, idx) => ({
    id: `req-${act.referenceId}-${idx}`,
    type: 'request_event',
    description: act.note || `Status set to ${act.status}`,
    referenceId: act.referenceId,
    timestamp: act.changedAt,
    actor: act.actorLabel || 'System',
  }));

  const recentActivity = [...requestActivities, ...reviewActivities]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 12);

  return {
    statistics: {
      totalRequests,
      newRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      rejectedRequests,
      upcomingDeadlines: upcomingDeadlinesCount,
      unreadMessagesCount,
    },
    statusBreakdown,
    requestTrends: {
      range: resolvedRange,
      points: trendsAgg.map((pt) => ({ date: pt._id, count: pt.count })),
    },
    workCategories,
    recentRequests,
    upcomingDeadlines,
    recentClients: recentClientsAgg,
    workload: {
      totalPages: w.totalPages || 0,
      pagesInProgress: w.pagesInProgress || 0,
      pagesCompleted: w.pagesCompleted || 0,
      estimatedValue: Math.round((w.estimatedValue || 0) * 100) / 100,
      confirmedValue: Math.round((w.confirmedValue || 0) * 100) / 100,
    },
    recentActivity,
    reviews: {
      averageRating: averageRealRating,
      totalApproved: approvedReviews.length,
      pendingReviews: pendingReviewsCount,
      totalSubmitted: realReviewsAll.length,
      recentReviews: recentRealReviews,
    },
  };
}

export async function getAdminRequests({ adminId, query }) {
  const {
    search,
    status,
    category,
    workType,
    completionDate,
    deadlines,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = {};
  if (status && status !== 'All') {
    if (status === 'Pending') {
      filter.status = { $in: PENDING_STATUS_GROUP };
    } else {
      filter.status = status;
    }
  }

  if (deadlines === 'upcoming') {
    filter.status = { $nin: ['Completed', 'Rejected'] };
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { assignedCompletionDate: { $ne: null } },
        { assignedDeliveryDate: { $ne: null } },
      ],
    });
  }

  const selectedType = workType && workType !== 'All' ? workType : category;
  if (selectedType && selectedType !== 'All') {
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ 'workDetails.workType': selectedType }, { category: selectedType }],
    });
  }

  if (completionDate && !Number.isNaN(Date.parse(completionDate))) {
    const dayStart = new Date(completionDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(completionDate);
    dayEnd.setHours(23, 59, 59, 999);

    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { assignedDeliveryDate: { $gte: dayStart, $lte: dayEnd } },
        { assignedCompletionDate: { $gte: dayStart, $lte: dayEnd } },
        { preferredDeliveryDate: { $gte: dayStart, $lte: dayEnd } },
      ],
    });
  }

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    const matchingClients = await User.find({
      role: USER_ROLES.CLIENT,
      $or: [{ name: regex }, { phone: regex }],
    }).select('_id');
    const clientIds = matchingClients.map((c) => c._id);

    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { requestId: regex },
        { referenceId: regex },
        { title: regex },
        { category: regex },
        { 'clientInfo.name': regex },
        { 'clientInfo.phone': regex },
        { 'clientInfo.whatsappNumber': regex },
        { 'workDetails.subject': regex },
        { 'workDetails.topic': regex },
        ...(clientIds.length ? [{ client: { $in: clientIds } }] : []),
      ],
    });
  }

  const allowedSortFields = new Set([
    'createdAt',
    'preferredDeliveryDate',
    'assignedDeliveryDate',
    'status',
  ]);
  const safeSortField =
    deadlines === 'upcoming'
      ? 'assignedDeliveryDate'
      : allowedSortFields.has(sortBy)
        ? sortBy
        : 'createdAt';
  const sortDirection = deadlines === 'upcoming' ? 1 : sortOrder === 'asc' ? 1 : -1;

  const [requests, total] = await Promise.all([
    Request.find(filter)
      .sort({ [safeSortField]: sortDirection })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('client', 'name phone'),
    Request.countDocuments(filter),
  ]);

  const enrichedRequests = await attachUnreadCounts(requests, adminId, true);

  return {
    requests: enrichedRequests,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}

export async function updateRequestStatus({ identifier, adminUser, status, note, rejectionReason }) {
  const request = await findRequestByIdentifier(identifier, { includeAdminNotes: true });

  if (status === 'Rejected') {
    const reason = (rejectionReason || note || '').trim();
    if (!reason) {
      throw new ApiError(400, 'A rejection reason is required when rejecting a request.');
    }
    request.rejectionReason = reason;
  } else if (request.status === 'Rejected' && status !== 'Rejected') {
    request.rejectionReason = '';
  }

  request.status = status;
  request.statusHistory.push({
    status,
    changedBy: adminUser._id,
    changedByLabel: adminUser.name,
    note: note || (status === 'Rejected' ? request.rejectionReason : `Status updated to ${status}`),
    changedAt: new Date(),
  });

  await request.save();

  notificationService.emitStatusUpdated({
    requestId: request.requestId,
    status: request.status,
    assignedDeliveryDate: request.assignedDeliveryDate,
  });

  return findRequestByIdentifier(request._id, { includeAdminNotes: true });
}

export async function updateRequestDeliveryDate({
  identifier,
  adminUser,
  assignedCompletionDate,
  assignedDeliveryDate,
  note,
}) {
  const request = await findRequestByIdentifier(identifier, { includeAdminNotes: true });

  const parsedDate = new Date(assignedCompletionDate || assignedDeliveryDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid completion date provided.');
  }

  const wasAssigned = Boolean(request.assignedDeliveryDate || request.assignedCompletionDate);
  request.assignedDeliveryDate = parsedDate;
  request.assignedCompletionDate = parsedDate;
  request.statusHistory.push({
    status: request.status,
    changedBy: adminUser._id,
    changedByLabel: adminUser.name,
    note:
      note ||
      `${wasAssigned ? 'Updated' : 'Assigned'} completion date to ${parsedDate.toISOString().split('T')[0]}`,
    changedAt: new Date(),
  });

  await request.save();

  notificationService.emitStatusUpdated({
    requestId: request.requestId,
    status: request.status,
    assignedDeliveryDate: request.assignedDeliveryDate,
  });

  return findRequestByIdentifier(request._id, { includeAdminNotes: true });
}

export async function updateRequestPricing({
  identifier,
  adminUser,
  finalAmount,
  pricePerPage,
  plan,
  note,
}) {
  const request = await findRequestByIdentifier(identifier, { includeAdminNotes: true });

  const resolvedFinal = Number(finalAmount);
  if (Number.isNaN(resolvedFinal) || resolvedFinal < 0) {
    throw new ApiError(400, 'Invalid final price amount.');
  }

  if (plan) {
    request.pricingPlan = plan;
    request.pricing.plan = plan;
  }
  if (typeof pricePerPage === 'number' && !Number.isNaN(pricePerPage)) {
    request.pricing.pricePerPage = pricePerPage;
  }

  const prevFinal = request.pricing?.finalAmount;
  request.pricing.finalAmount = Math.round(resolvedFinal * 100) / 100;

  request.statusHistory.push({
    status: request.status,
    changedBy: adminUser._id,
    changedByLabel: adminUser.name,
    note:
      note ||
      `${prevFinal !== null && prevFinal !== undefined ? 'Updated' : 'Confirmed'} final price: ₹${request.pricing.finalAmount}`,
    changedAt: new Date(),
  });

  await request.save();
  return findRequestByIdentifier(request._id, { includeAdminNotes: true });
}

export async function updateRequestAdminNotes({ identifier, adminNotes }) {
  const request = await findRequestByIdentifier(identifier, { includeAdminNotes: true });
  request.adminNotes = adminNotes || '';
  await request.save();
  return findRequestByIdentifier(request._id, { includeAdminNotes: true });
}

export async function deleteRequestAttachment({ identifier, attachmentId, adminUser }) {
  const request = await findRequestByIdentifier(identifier, { includeAdminNotes: true });
  const target = request.attachments.id(attachmentId);
  if (!target) {
    throw new ApiError(404, 'Attachment not found.');
  }

  const removedName = target.originalName || target.fileName || target.filename;
  deleteStoredFile(target);
  target.deleteOne();

  request.statusHistory.push({
    status: request.status,
    changedBy: adminUser._id,
    changedByLabel: adminUser.name,
    note: `Removed attachment: ${removedName}`,
    changedAt: new Date(),
  });

  await request.save();
  return findRequestByIdentifier(request._id, { includeAdminNotes: true });
}

export async function rejectWritingRequest({ identifier, adminUser, reason }) {
  return updateRequestStatus({
    identifier,
    adminUser,
    status: 'Rejected',
    note: reason,
    rejectionReason: reason,
  });
}

/**
 * Aggregates unique clients deduplicated by phone number from MongoDB Request records.
 * Never returns email addresses or passwords.
 */
export async function getAdminClients({ query }) {
  const { search, page = 1, limit = 12 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));

  const matchStage = {
    'clientInfo.phone': { $exists: true, $ne: '' },
  };

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    matchStage.$or = [
      { 'clientInfo.name': regex },
      { 'clientInfo.phone': regex },
      { 'clientInfo.whatsappNumber': regex },
    ];
  }

  const [aggregatedClients, countAgg] = await Promise.all([
    Request.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$clientInfo.phone',
          name: { $first: '$clientInfo.name' },
          phone: { $first: '$clientInfo.phone' },
          whatsappNumber: { $first: '$clientInfo.whatsappNumber' },
          totalRequests: { $sum: 1 },
          pendingRequests: {
            $sum: {
              $cond: [{ $in: ['$status', ['New', ...PENDING_STATUS_GROUP]] }, 1, 0],
            },
          },
          inProgressRequests: {
            $sum: {
              $cond: [{ $in: ['$status', ['Accepted', 'In Progress']] }, 1, 0],
            },
          },
          completedRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          lastRequestAt: { $first: '$createdAt' },
          latestWorkCategory: {
            $first: { $ifNull: ['$workDetails.workType', '$category'] },
          },
          latestReferenceId: {
            $first: { $ifNull: ['$referenceId', '$requestId'] },
          },
        },
      },
      { $sort: { lastRequestAt: -1 } },
      { $skip: (pageNum - 1) * limitNum },
      { $limit: limitNum },
    ]),
    Request.aggregate([
      { $match: matchStage },
      { $group: { _id: '$clientInfo.phone' } },
      { $count: 'total' },
    ]),
  ]);

  const total = countAgg[0]?.total || 0;

  return {
    clients: aggregatedClients.map((c) => ({
      _id: c._id,
      name: c.name,
      phone: c.phone,
      whatsappNumber: c.whatsappNumber || '',
      lastRequestAt: c.lastRequestAt,
      latestWorkCategory: c.latestWorkCategory,
      latestReferenceId: c.latestReferenceId,
      requestStats: {
        totalRequests: c.totalRequests,
        pendingRequests: c.pendingRequests,
        inProgressRequests: c.inProgressRequests,
        completedRequests: c.completedRequests,
      },
    })),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}
