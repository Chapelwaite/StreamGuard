import { Router } from 'express';

import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { stats, charts } from '../controllers/dashboard.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/stats', asyncHandler(stats));
router.get('/charts', asyncHandler(charts));

export default router;
