import { Router } from 'express';
import {
  createMessage,
  listMessages,
  readAllMessages,
  readMessage,
} from '../controllers/message.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadAttachments } from '../middleware/upload.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { sendMessageSchema } from '../validators/request.validator.js';

const router = Router();

router.get('/requests/:requestId/messages', authenticate, listMessages);
router.post(
  '/requests/:requestId/messages',
  authenticate,
  uploadAttachments,
  validateBody(sendMessageSchema),
  createMessage
);
router.patch('/requests/:requestId/messages/read-all', authenticate, readAllMessages);
router.patch('/messages/:messageId/read', authenticate, readMessage);

export default router;
