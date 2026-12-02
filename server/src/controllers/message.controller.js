import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import { processUploadedFiles } from '../middleware/upload.middleware.js';
import {
  getRequestMessages,
  markAllRequestMessagesRead,
  markMessageAsRead,
  sendRequestMessage,
} from '../services/message.service.js';

export const listMessages = asyncHandler(async (req, res) => {
  const data = await getRequestMessages({
    identifier: req.params.requestId,
    currentUser: req.user,
  });
  res.status(200).json(new ApiResponse(200, data, 'Messages fetched successfully'));
});

export const createMessage = asyncHandler(async (req, res) => {
  const attachments = await processUploadedFiles(req.files || []);
  const message = await sendRequestMessage({
    identifier: req.params.requestId,
    currentUser: req.user,
    text: req.body.message,
    attachments,
  });
  res.status(201).json(new ApiResponse(201, { message }, 'Message sent successfully'));
});

export const readMessage = asyncHandler(async (req, res) => {
  const message = await markMessageAsRead({
    messageId: req.params.messageId,
    currentUser: req.user,
  });
  res.status(200).json(new ApiResponse(200, { message }, 'Message marked as read'));
});

export const readAllMessages = asyncHandler(async (req, res) => {
  const result = await markAllRequestMessagesRead({
    identifier: req.params.requestId,
    currentUser: req.user,
  });
  res.status(200).json(new ApiResponse(200, result, 'All messages marked as read'));
});
