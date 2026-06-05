import { Router } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middleware/validateRequest.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
  getSettings,
  updateSettings,
  updateProfile,
  updatePassword,
} from '../controllers/user.controller.js';

const router = Router();

// All user routes require authentication.
router.use(authMiddleware);

// GET /api/user/settings
router.get('/settings', getSettings);

// PUT /api/user/settings
router.put(
  '/settings',
  [
    body('defaultCheckIntervalSeconds')
      .optional()
      .isInt({ min: 30 })
      .withMessage('Check interval must be at least 30 seconds'),
    body('timeoutSeconds')
      .optional()
      .isInt({ min: 3 })
      .withMessage('Timeout must be at least 3 seconds'),
    body('degradedThresholdMs')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Degraded threshold must be a positive number'),
  ],
  validateRequest,
  updateSettings
);

// PUT /api/user/profile
router.put(
  '/profile',
  [
    body('fullName')
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage('Full name must be at least 2 characters'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('A valid email is required')
      .normalizeEmail(),
  ],
  validateRequest,
  updateProfile
);

// PUT /api/user/password
router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters'),
  ],
  validateRequest,
  updatePassword
);

export default router;
