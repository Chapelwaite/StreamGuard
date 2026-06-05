import { Router } from 'express';
import { body } from 'express-validator';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { checkNowLimiter } from '../middleware/rateLimitMiddleware.js';
import { isValidHttpUrl } from '../utils/normalizeUrl.js';
import {
  list,
  create,
  getOne,
  update,
  remove,
  checkNow,
} from '../controllers/channels.controller.js';

const router = Router();

router.use(authMiddleware);

const createValidators = [
  body('name')
    .isString()
    .withMessage('Name is required')
    .bail()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters'),
  body('streamUrl')
    .isString()
    .withMessage('Stream URL is required')
    .bail()
    .custom((value) => isValidHttpUrl(value))
    .withMessage('Stream URL must be a valid http(s) URL'),
  body('checkIntervalSeconds')
    .optional()
    .isInt({ min: 30 })
    .withMessage('Check interval must be at least 30 seconds'),
  body('groupId').optional({ nullable: true }).isString().withMessage('groupId must be a string'),
  body('logoUrl').optional({ nullable: true }).isString().withMessage('logoUrl must be a string'),
  body('notes').optional({ nullable: true }).isString().withMessage('notes must be a string'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const updateValidators = [
  body('name')
    .optional()
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters'),
  body('streamUrl')
    .optional()
    .custom((value) => isValidHttpUrl(value))
    .withMessage('Stream URL must be a valid http(s) URL'),
  body('checkIntervalSeconds')
    .optional()
    .isInt({ min: 30 })
    .withMessage('Check interval must be at least 30 seconds'),
  body('groupId').optional({ nullable: true }).isString().withMessage('groupId must be a string'),
  body('logoUrl').optional({ nullable: true }).isString().withMessage('logoUrl must be a string'),
  body('notes').optional({ nullable: true }).isString().withMessage('notes must be a string'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

router.get('/', asyncHandler(list));
router.post('/', createValidators, validateRequest, asyncHandler(create));
router.get('/:id', asyncHandler(getOne));
router.put('/:id', updateValidators, validateRequest, asyncHandler(update));
router.delete('/:id', asyncHandler(remove));
router.post('/:id/check-now', checkNowLimiter, asyncHandler(checkNow));

export default router;
