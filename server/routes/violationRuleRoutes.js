import express from 'express';
import {
  getViolationRules,
  createViolationRule,
  updateViolationRule
} from '../controllers/regionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getViolationRules);
router.post('/', protect, authorize('admin'), createViolationRule);
router.put('/:id', protect, authorize('admin'), updateViolationRule);

export default router;
