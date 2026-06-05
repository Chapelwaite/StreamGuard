import { Router } from 'express';

import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { list, getOne } from '../controllers/incidents.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(list));
router.get('/:id', asyncHandler(getOne));

export default router;
