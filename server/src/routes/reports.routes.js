import { Router } from 'express';

import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { exportCsv } from '../controllers/reports.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/export/csv', asyncHandler(exportCsv));

export default router;
