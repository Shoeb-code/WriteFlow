import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  deleteRequestAttachment,
  findRequestByIdentifier,
  getAdminClients,
  getAdminDashboardStats,
  getAdminRequests,
  rejectWritingRequest,
  updateRequestAdminNotes,
  updateRequestDeliveryDate,
  updateRequestPricing,
  updateRequestStatus,
} from '../services/request.service.js';
import Request from '../models/Request.model.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getAdminDashboardStats(req.user._id, req.query.trendRange);
  res.status(200).json(new ApiResponse(200, data, 'Admin dashboard loaded successfully'));
});

export const getAllRequests = asyncHandler(async (req, res) => {
  const data = await getAdminRequests({
    adminId: req.user._id,
    query: req.query,
  });
  res.status(200).json(new ApiResponse(200, data, 'Admin requests fetched successfully'));
});

export const getAdminRequestDetails = asyncHandler(async (req, res) => {
  const request = await findRequestByIdentifier(req.params.requestId, { includeAdminNotes: true });

  const phone = request.clientInfo?.phone;
  const totalRequests = phone
    ? await Request.countDocuments({ 'clientInfo.phone': phone })
    : request.client?._id
      ? await Request.countDocuments({ client: request.client._id })
      : 1;

  res.status(200).json(
    new ApiResponse(
      200,
      {
        request,
        clientSummary: {
          totalRequests,
        },
      },
      'Request details fetched successfully'
    )
  );
});

export const patchRequestStatus = asyncHandler(async (req, res) => {
  const request = await updateRequestStatus({
    identifier: req.params.requestId,
    adminUser: req.user,
    status: req.body.status,
    note: req.body.note,
    rejectionReason: req.body.rejectionReason,
  });

  res.status(200).json(new ApiResponse(200, { request }, `Request status updated to ${request.status}`));
});

export const patchDeliveryDate = asyncHandler(async (req, res) => {
  const request = await updateRequestDeliveryDate({
    identifier: req.params.requestId,
    adminUser: req.user,
    assignedCompletionDate: req.body.assignedCompletionDate,
    assignedDeliveryDate: req.body.assignedDeliveryDate,
    note: req.body.note,
  });

  res.status(200).json(new ApiResponse(200, { request }, 'Completion date updated successfully'));
});

export const patchPricing = asyncHandler(async (req, res) => {
  const request = await updateRequestPricing({
    identifier: req.params.requestId,
    adminUser: req.user,
    finalAmount: req.body.finalAmount,
    pricePerPage: req.body.pricePerPage,
    plan: req.body.plan,
    note: req.body.note,
  });

  res.status(200).json(new ApiResponse(200, { request }, 'Final pricing updated successfully'));
});

export const patchAdminNotes = asyncHandler(async (req, res) => {
  const request = await updateRequestAdminNotes({
    identifier: req.params.requestId,
    adminUser: req.user,
    adminNotes: req.body.adminNotes,
  });

  res.status(200).json(new ApiResponse(200, { request }, 'Internal admin notes saved'));
});

export const removeAttachment = asyncHandler(async (req, res) => {
  const request = await deleteRequestAttachment({
    identifier: req.params.requestId,
    attachmentId: req.params.attachmentId,
    adminUser: req.user,
  });

  res.status(200).json(new ApiResponse(200, { request }, 'Attachment removed successfully'));
});

export const postRejectRequest = asyncHandler(async (req, res) => {
  const request = await rejectWritingRequest({
    identifier: req.params.requestId,
    adminUser: req.user,
    reason: req.body.reason,
  });

  res.status(200).json(new ApiResponse(200, { request }, 'Request rejected successfully'));
});

export const listClients = asyncHandler(async (req, res) => {
  const data = await getAdminClients({ query: req.query });
  res.status(200).json(new ApiResponse(200, data, 'Clients fetched successfully'));
});
