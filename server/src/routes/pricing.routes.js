import { Router } from 'express';
import { optionalAuthenticate } from '../middleware/auth.middleware.js';
import {
  fetchPublicContent,
  fetchPublicPlans,
  fetchPublicPricing,
} from '../controllers/pricing.controller.js';

const router = Router();

router.get('/', optionalAuthenticate, fetchPublicPricing);
router.get('/plans', optionalAuthenticate, fetchPublicPlans);
router.get('/content', optionalAuthenticate, fetchPublicContent);

export default router;
