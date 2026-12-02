import Message from '../models/Message.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { USER_ROLES } from '../utils/constants.js';
import { assertRequestAccess, findRequestByIdentifier } from './request.service.js';
import notificationService from './notification.service.js';

export async function getRequestMessages({ identifier, currentUser }) {
  const request = await findRequestByIdentifier(identifier);
  assertRequestAccess(request, currentUser);

  const messages = await Message.find({ request: request._id })
    .sort({ createdAt: 1 })
    .populate('sender', 'name email role')
    .populate('receiver', 'name email role');

  const clientId = request.client?._id;
  const unreadFilter =
    currentUser.role === USER_ROLES.ADMIN
      ? clientId
        ? { request: request._id, sender: clientId, isRead: false }
        : { request: request._id, sender: null, isRead: false }
      : { request: request._id, receiver: currentUser._id, isRead: false };

  const unreadCount = await Message.countDocuments(unreadFilter);

  return {
    requestId: request.requestId,
    messages,
    unreadCount,
  };
}

export async function sendRequestMessage({ identifier, currentUser, text, attachments = [] }) {
  const trimmed = (text || '').trim();
  if (!trimmed && attachments.length === 0) {
    throw new ApiError(400, 'Please enter a message or attach a file.');
  }

  const request = await findRequestByIdentifier(identifier);
  assertRequestAccess(request, currentUser);

  let receiverId;
  if (currentUser.role === USER_ROLES.CLIENT) {
    const adminUser = await User.findOne({ role: USER_ROLES.ADMIN, isActive: true }).sort({
      createdAt: 1,
    });
    if (!adminUser) {
      throw new ApiError(500, 'No administrator account is currently available to receive messages.');
    }
    receiverId = adminUser._id;
  } else {
    if (!request.client?._id) {
      throw new ApiError(
        400,
        'This request was submitted without a client portal account. Please contact the client via phone or WhatsApp.'
      );
    }
    receiverId = request.client._id;
  }

  const created = await Message.create({
    request: request._id,
    sender: currentUser._id,
    receiver: receiverId,
    message: trimmed,
    attachments,
    isRead: false,
  });

  const populated = await Message.findById(created._id)
    .populate('sender', 'name email role')
    .populate('receiver', 'name email role');

  notificationService.emitNewMessage({
    requestId: request.requestId,
    message: populated,
  });

  return populated;
}

export async function markMessageAsRead({ messageId, currentUser }) {
  const message = await Message.findById(messageId).populate('sender', 'role');
  if (!message) {
    throw new ApiError(404, 'Message not found.');
  }

  const isClientReceiver =
    currentUser.role === USER_ROLES.CLIENT &&
    message.receiver.toString() === currentUser._id.toString();
  const isAdminReceiver =
    currentUser.role === USER_ROLES.ADMIN && message.sender?.role === USER_ROLES.CLIENT;

  if (!isClientReceiver && !isAdminReceiver) {
    throw new ApiError(403, 'You cannot mark this message as read.');
  }

  if (!message.isRead) {
    message.isRead = true;
    message.readAt = new Date();
    await message.save();
  }

  return Message.findById(message._id)
    .populate('sender', 'name email role')
    .populate('receiver', 'name email role');
}

export async function markAllRequestMessagesRead({ identifier, currentUser }) {
  const request = await findRequestByIdentifier(identifier);
  assertRequestAccess(request, currentUser);

  const clientId = request.client?._id;
  const filter =
    currentUser.role === USER_ROLES.ADMIN
      ? clientId
        ? { request: request._id, sender: clientId, isRead: false }
        : { request: request._id, sender: null, isRead: false }
      : { request: request._id, receiver: currentUser._id, isRead: false };

  const result = await Message.updateMany(filter, {
    $set: { isRead: true, readAt: new Date() },
  });

  return { modifiedCount: result.modifiedCount };
}
