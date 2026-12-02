import { Router } from 'express';
import {
  getAdminRequestDetails,
  getAllRequests,
  getDashboard,
  listClients,
  patchDeliveryDate,
  patchRequestStatus,
  postRejectRequest,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  rejectRequestSchema,
  updateDeliveryDateSchema,
  updateStatusSchema,
} from '../validators/request.validator.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', getDashboard);
router.get('/requests', getAllRequests);
router.get('/requests/:requestId', getAdminRequestDetails);
router.patch('/requests/:requestId/status', validateBody(updateStatusSchema), patchRequestStatus);
router.patch(
  '/requests/:requestId/delivery-date',
  validateBody(updateDeliveryDateSchema),
  patchDeliveryDate
);
router.post('/requests/:requestId/reject', validateBody(rejectRequestSchema), postRejectRequest);
router.get('/clients', listClients);

export default router;
