import { Router } from 'express';
import { body } from 'express-validator';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { list, create, update, remove } from '../controllers/groups.controller.js';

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
  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be a string'),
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
  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be a string'),
];

router.get('/', asyncHandler(list));
router.post('/', createValidators, validateRequest, asyncHandler(create));
router.put('/:id', updateValidators, validateRequest, asyncHandler(update));
router.delete('/:id', asyncHandler(remove));

export default router;
