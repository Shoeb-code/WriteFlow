import { Router } from 'express';
import {
  getAdminRequestDetails,
  getAllRequests,
  getDashboard,
  listClients,
  patchAdminNotes,
  patchDeliveryDate,
  patchPricing,
  patchRequestStatus,
  postRejectRequest,
  removeAttachment,
} from '../controllers/admin.controller.js';
import {
  approveReview,
  deleteReview,
  listAdminReviews,
  rejectReview,
} from '../controllers/review.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  rejectRequestSchema,
  updateAdminNotesSchema,
  updateDeliveryDateSchema,
  updatePricingSchema,
  updateStatusSchema,
} from '../validators/request.validator.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', getDashboard);
router.get('/requests', getAllRequests);
router.get('/requests/:requestId', getAdminRequestDetails);
router.patch('/requests/:requestId/status', validateBody(updateStatusSchema), patchRequestStatus);
router.patch(
  '/requests/:requestId/deadline',
  validateBody(updateDeliveryDateSchema),
  patchDeliveryDate
);
router.patch(
  '/requests/:requestId/delivery-date',
  validateBody(updateDeliveryDateSchema),
  patchDeliveryDate
);
router.patch('/requests/:requestId/pricing', validateBody(updatePricingSchema), patchPricing);
router.patch('/requests/:requestId/notes', validateBody(updateAdminNotesSchema), patchAdminNotes);
router.delete('/requests/:requestId/attachments/:attachmentId', removeAttachment);
router.post('/requests/:requestId/reject', validateBody(rejectRequestSchema), postRejectRequest);
router.get('/clients', listClients);

// Admin Reviews Moderation
router.get('/reviews', listAdminReviews);
router.patch('/reviews/:reviewId/approve', approveReview);
router.patch('/reviews/:reviewId/reject', rejectReview);
router.delete('/reviews/:reviewId', deleteReview);

export default router;
