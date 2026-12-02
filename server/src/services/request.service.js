import mongoose from 'mongoose';
import Request from '../models/Request.model.js';
import Message from '../models/Message.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { generateRequestId } from '../utils/generateRequestId.js';
import { calculateServerQuote, USER_ROLES } from '../utils/constants.js';
import notificationService from './notification.service.js';

async function createUniqueRequestId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateRequestId();
    const exists = await Request.exists({ requestId: candidate });
    if (!exists) {
      return candidate;
    }
  }
  throw new ApiError(500, 'Could not generate a unique request ID. Please try again.');
}

export async function findRequestByIdentifier(identifier) {
  const query = mongoose.Types.ObjectId.isValid(identifier)
    ? { $or: [{ _id: identifier }, { requestId: identifier }] }
    : { requestId: identifier };

  const request = await Request.findOne(query)
    .populate('client', 'name email phone role isActive createdAt')
    .populate('statusHistory.changedBy', 'name email role');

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
  if (clientId !== user._id.toString()) {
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

export async function createWritingRequest({ clientUser, payload, attachments }) {
  const requestId = await createUniqueRequestId();

  const preferredDate = new Date(payload.preferredDeliveryDate);
  if (Number.isNaN(preferredDate.getTime())) {
    throw new ApiError(400, 'Invalid preferred delivery date.');
  }

  const computedPages = payload.pages || Math.max(1, Math.ceil(Number(payload.wordCount) / 275));
  const quote = calculateServerQuote({
    pricingPlan: payload.pricingPlan,
    pages: computedPages,
    category: payload.category,
    preferredDeliveryDate: preferredDate,
  });

  const request = await Request.create({
    requestId,
    client: clientUser._id,
    title: payload.title,
    category: payload.category,
    description: payload.description,
    wordCount: payload.wordCount,
    pages: quote.pages,
    pricingPlan: quote.pricingPlan,
    estimatedPrice: quote.estimatedPrice,
    attachments,
    preferredDeliveryDate: preferredDate,
    additionalInstructions: payload.additionalInstructions || '',
    status: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        changedBy: clientUser._id,
        note: `Writing request submitted by client (${quote.pricingPlan} plan · ${quote.pages} page${quote.pages > 1 ? 's' : ''}).`,
        changedAt: new Date(),
      },
    ],
  });

  return Request.findById(request._id)
    .populate('client', 'name email phone createdAt')
    .populate('statusHistory.changedBy', 'name role');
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
    filter.$or = [{ requestId: regex }, { title: regex }, { category: regex }];
  }

  const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const [requests, total, allClientRequests, latestAdminMessages] = await Promise.all([
    Request.find(filter)
      .sort(sortOrder)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('client', 'name email phone'),
    Request.countDocuments(filter),
    Request.find({ client: clientId }).select('status'),
    Message.find({ receiver: clientId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('sender', 'name email role')
      .populate('request', 'requestId title status'),
  ]);

  const enrichedRequests = await attachUnreadCounts(requests, clientId);

  const stats = {
    total: allClientRequests.length,
    pending: allClientRequests.filter((r) => r.status === 'Pending').length,
    inProgress: allClientRequests.filter((r) =>
      ['Under Review', 'Awaiting Client Response', 'Accepted', 'In Progress'].includes(r.status)
    ).length,
    completed: allClientRequests.filter((r) => r.status === 'Completed').length,
    rejected: allClientRequests.filter((r) => r.status === 'Rejected').length,
  };

  return {
    requests: enrichedRequests,
    stats,
    latestMessages: latestAdminMessages,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}

export async function getAdminDashboardStats(adminId) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const adminUsers = await User.find({ role: USER_ROLES.ADMIN }).select('_id');
  const adminIds = adminUsers.map((a) => a._id);

  const [
    totalRequests,
    pendingRequests,
    inProgressRequests,
    completedRequests,
    newRequests,
    underReviewRequests,
    awaitingResponseRequests,
    rejectedRequests,
    totalClients,
    unreadMessagesCount,
    recentRequestsRaw,
  ] = await Promise.all([
    Request.countDocuments(),
    Request.countDocuments({ status: 'Pending' }),
    Request.countDocuments({ status: 'In Progress' }),
    Request.countDocuments({ status: 'Completed' }),
    Request.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Request.countDocuments({ status: 'Under Review' }),
    Request.countDocuments({ status: 'Awaiting Client Response' }),
    Request.countDocuments({ status: 'Rejected' }),
    User.countDocuments({ role: USER_ROLES.CLIENT }),
    Message.countDocuments({ receiver: { $in: adminIds }, isRead: false }),
    Request.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('client', 'name email phone'),
  ]);

  const recentRequests = await attachUnreadCounts(recentRequestsRaw, adminId, true);

  return {
    stats: {
      totalRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      newRequests,
      underReviewRequests,
      awaitingResponseRequests,
      rejectedRequests,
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
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = {};
  if (status && status !== 'All') filter.status = status;
  if (category && category !== 'All') filter.category = category;

  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    const matchingClients = await User.find({
      role: USER_ROLES.CLIENT,
      $or: [{ name: regex }, { email: regex }],
    }).select('_id');
    const clientIds = matchingClients.map((c) => c._id);

    filter.$or = [
      { requestId: regex },
      { title: regex },
      { category: regex },
      ...(clientIds.length ? [{ client: { $in: clientIds } }] : []),
    ];
  }

  const allowedSortFields = new Set(['createdAt', 'preferredDeliveryDate', 'assignedDeliveryDate', 'status']);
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
  const request = await findRequestByIdentifier(identifier);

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
    note: note || (status === 'Rejected' ? request.rejectionReason : `Status updated to ${status}`),
    changedAt: new Date(),
  });

  await request.save();

  notificationService.emitStatusUpdated({
    requestId: request.requestId,
    status: request.status,
    assignedDeliveryDate: request.assignedDeliveryDate,
  });

  return findRequestByIdentifier(request._id);
}

export async function updateRequestDeliveryDate({ identifier, adminUser, assignedDeliveryDate, note }) {
  const request = await findRequestByIdentifier(identifier);

  const parsedDate = new Date(assignedDeliveryDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid delivery date provided.');
  }

  const wasAssigned = Boolean(request.assignedDeliveryDate);
  request.assignedDeliveryDate = parsedDate;
  request.statusHistory.push({
    status: request.status,
    changedBy: adminUser._id,
    note:
      note ||
      `${wasAssigned ? 'Updated' : 'Assigned'} delivery date to ${parsedDate.toISOString().split('T')[0]}`,
    changedAt: new Date(),
  });

  await request.save();

  notificationService.emitStatusUpdated({
    requestId: request.requestId,
    status: request.status,
    assignedDeliveryDate: request.assignedDeliveryDate,
  });

  return findRequestByIdentifier(request._id);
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
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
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
