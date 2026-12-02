import crypto from 'crypto';
import mongoose from 'mongoose';
import Request from '../models/Request.model.js';
import Counter from '../models/Counter.model.js';
import Message from '../models/Message.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { generateRequestId } from '../utils/generateRequestId.js';
import {
  calculateServerQuote,
  normalizeIndianPhone,
  USER_ROLES,
  WORDS_PER_PAGE,
} from '../utils/constants.js';
import { deleteStoredFile } from '../middleware/upload.middleware.js';
import notificationService from './notification.service.js';

function hashTrackingToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function maskPhone(phone = '') {
  if (!phone || phone.length < 4) return '******';
  return `${phone.slice(0, 4)} ******${phone.slice(-4)}`;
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
  // Duplicate-submission protection when client provides a submissionKey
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

  const quote = calculateServerQuote({
    pricingPlan: payload.pricingPlan || 'Standard',
    pages: resolvedPages,
  });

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
      phone: normalizedPhone,
      whatsappNumber: normalizedWhatsapp,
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
    pendingRequests: allClientRequests.filter((r) =>
      ['New', 'Pending', 'Under Review', 'Awaiting Client Response', 'Awaiting Client Confirmation'].includes(
        r.status
      )
    ).length,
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

export async function getAdminDashboardStats(adminId) {
  const adminUsers = await User.find({ role: USER_ROLES.ADMIN }).select('_id');
  const adminIds = adminUsers.map((a) => a._id);

  const [
    totalRequests,
    newRequests,
    pendingRequests,
    inProgressRequests,
    completedRequests,
    rejectedRequests,
    underReviewRequests,
    awaitingConfirmationRequests,
    totalClients,
    unreadMessagesCount,
    recentRequestsRaw,
  ] = await Promise.all([
    Request.countDocuments(),
    Request.countDocuments({ status: 'New' }),
    Request.countDocuments({
      status: { $in: ['Pending', 'Under Review', 'Awaiting Client Confirmation', 'Awaiting Client Response'] },
    }),
    Request.countDocuments({ status: { $in: ['Accepted', 'In Progress'] } }),
    Request.countDocuments({ status: 'Completed' }),
    Request.countDocuments({ status: 'Rejected' }),
    Request.countDocuments({ status: 'Under Review' }),
    Request.countDocuments({
      status: { $in: ['Awaiting Client Confirmation', 'Awaiting Client Response'] },
    }),
    User.countDocuments({ role: USER_ROLES.CLIENT }),
    Message.countDocuments({ receiver: { $in: adminIds }, isRead: false }),
    Request.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('client', 'name email phone'),
  ]);

  const recentRequests = await attachUnreadCounts(recentRequestsRaw, adminId, true);

  return {
    stats: {
      totalRequests,
      newRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      rejectedRequests,
      underReviewRequests,
      awaitingResponseRequests: awaitingConfirmationRequests,
      totalClients,
      unreadMessagesCount,
    },
    recentRequests,
  };
}

export async function getAdminRequests({ adminId, query }) {
  const {
    search,
    status,
    category,
    workType,
    completionDate,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = {};
  if (status && status !== 'All') filter.status = status;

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
        { preferredDeliveryDate: { $gte: dayStart, $lte: dayEnd } },
      ],
    });
  }

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    const matchingClients = await User.find({
      role: USER_ROLES.CLIENT,
      $or: [{ name: regex }, { email: regex }, { phone: regex }],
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
  const safeSortField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [requests, total] = await Promise.all([
    Request.find(filter)
      .sort({ [safeSortField]: sortDirection })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('client', 'name email phone'),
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

export async function updateRequestAdminNotes({ identifier, adminUser, adminNotes }) {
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

export async function getAdminClients({ query }) {
  const { search, page = 1, limit = 12 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));

  const filter = { role: USER_ROLES.CLIENT };
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [clients, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  const clientIds = clients.map((c) => c._id);
  const requestStats = await Request.aggregate([
    { $match: { client: { $in: clientIds } } },
    {
      $group: {
        _id: '$client',
        totalRequests: { $sum: 1 },
        pendingRequests: {
          $sum: { $cond: [{ $in: ['$status', ['New', 'Pending']] }, 1, 0] },
        },
        inProgressRequests: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        completedRequests: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        lastRequestAt: { $max: '$createdAt' },
      },
    },
  ]);

  const statsMap = new Map(requestStats.map((s) => [s._id.toString(), s]));

  const enrichedClients = clients.map((client) => {
    const s = statsMap.get(client._id.toString()) || {
      totalRequests: 0,
      pendingRequests: 0,
      inProgressRequests: 0,
      completedRequests: 0,
      lastRequestAt: null,
    };
    return {
      ...client.toJSON(),
      requestStats: {
        totalRequests: s.totalRequests,
        pendingRequests: s.pendingRequests,
        inProgressRequests: s.inProgressRequests,
        completedRequests: s.completedRequests,
        lastRequestAt: s.lastRequestAt,
      },
    };
  });

  return {
    clients: enrichedClients,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}
