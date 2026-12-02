import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  findRequestByIdentifier,
  getAdminClients,
  getAdminDashboardStats,
  getAdminRequests,
  rejectWritingRequest,
  updateRequestDeliveryDate,
  updateRequestStatus,
} from '../services/request.service.js';
import Request from '../models/Request.model.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getAdminDashboardStats(req.user._id);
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
  const request = await findRequestByIdentifier(req.params.requestId);
  const clientTotalRequests = await Request.countDocuments({ client: request.client._id });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        request,
        clientSummary: {
          totalRequests: clientTotalRequests,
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
    assignedDeliveryDate: req.body.assignedDeliveryDate,
    note: req.body.note,
  });

  res.status(200).json(new ApiResponse(200, { request }, 'Delivery date updated successfully'));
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
