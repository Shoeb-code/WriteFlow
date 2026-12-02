import { Router } from 'express';
import {
  createRequest,
  getMyRequests,
  getRequestById,
} from '../controllers/request.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireClient } from '../middleware/admin.middleware.js';
import { uploadAttachments } from '../middleware/upload.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createRequestSchema } from '../validators/request.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', requireClient, uploadAttachments, validateBody(createRequestSchema), createRequest);
router.get('/my-requests', requireClient, getMyRequests);
router.get('/:requestId', getRequestById);

export default router;
