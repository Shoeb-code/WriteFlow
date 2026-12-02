import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import { processUploadedFiles } from '../middleware/upload.middleware.js';
import {
  assertRequestAccess,
  createWritingRequest,
  findRequestByIdentifier,
  getClientRequests,
} from '../services/request.service.js';

export const createRequest = asyncHandler(async (req, res) => {
  const attachments = await processUploadedFiles(req.files || []);
  const request = await createWritingRequest({
    clientUser: req.user,
    payload: req.body,
    attachments,
  });

  res
    .status(201)
    .json(new ApiResponse(201, { request }, 'Writing request submitted successfully'));
});

export const getMyRequests = asyncHandler(async (req, res) => {
  const data = await getClientRequests({
    clientId: req.user._id,
    query: req.query,
  });

  res.status(200).json(new ApiResponse(200, data, 'Requests fetched successfully'));
});

export const getRequestById = asyncHandler(async (req, res) => {
  const request = await findRequestByIdentifier(req.params.requestId);
  assertRequestAccess(request, req.user);

  res.status(200).json(new ApiResponse(200, { request }, 'Request details fetched successfully'));
});
