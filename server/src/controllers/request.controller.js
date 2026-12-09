import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import { processUploadedFiles } from '../middleware/upload.middleware.js';
import {
  assertRequestAccess,
  createWritingRequest,
  findRequestByIdentifier,
  getClientRequests,
  getPublicRequestByReference,
} from '../services/request.service.js';
import {
  sendEmailOtp,
  sendPhoneOtp,
  verifyEmailOtp,
  verifyPhoneOtp,
} from '../services/otp.service.js';

export const requestEmailOtp = asyncHandler(async (req, res) => {
  const result = await sendEmailOtp(req.body?.email);
  res
    .status(200)
    .json(new ApiResponse(200, result, 'Verification code sent to your email address.'));
});

export const confirmEmailOtp = asyncHandler(async (req, res) => {
  const result = await verifyEmailOtp({
    email: req.body?.email,
    otp: req.body?.otp,
  });
  res.status(200).json(new ApiResponse(200, result, 'Email address verified successfully.'));
});

export const requestPhoneOtp = asyncHandler(async (req, res) => {
  const result = await sendPhoneOtp(req.body?.phone);
  res.status(200).json(new ApiResponse(200, result, 'Verification OTP sent to your phone number.'));
});

export const confirmPhoneOtp = asyncHandler(async (req, res) => {
  const result = await verifyPhoneOtp({
    phone: req.body?.phone,
    otp: req.body?.otp,
  });
  res.status(200).json(new ApiResponse(200, result, 'Phone number verified successfully.'));
});

export const createRequest = asyncHandler(async (req, res) => {
  const attachments = await processUploadedFiles(req.files || []);
  const result = await createWritingRequest({
    clientUser: req.user || null,
    payload: req.body,
    attachments,
  });

  res.status(201).json(
    new ApiResponse(
      201,
      {
        request: result.request,
        referenceId: result.referenceId,
        trackingToken: result.trackingToken,
      },
      'Your work request has been submitted successfully!'
    )
  );
});

export const getRequestByReference = asyncHandler(async (req, res) => {
  const trackingToken = req.query.token || req.headers['x-tracking-token'];
  const summary = await getPublicRequestByReference({
    referenceId: req.params.referenceId,
    trackingToken,
  });

  res.status(200).json(new ApiResponse(200, { request: summary }, 'Request status fetched'));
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
