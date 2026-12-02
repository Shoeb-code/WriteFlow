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

router.use(authenticate);

router.get('/requests/:requestId/messages', listMessages);
router.post(
  '/requests/:requestId/messages',
  uploadAttachments,
  validateBody(sendMessageSchema),
  createMessage
);
router.patch('/requests/:requestId/messages/read-all', readAllMessages);
router.patch('/messages/:messageId/read', readMessage);

export default router;
