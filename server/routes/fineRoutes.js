import express from 'express';
import {
  getFines,
  lookupFineStatus,
  getFineById,
  createDirectFine,
  payFine
} from '../controllers/fineController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/securityMiddleware.js';

const router = express.Router();

const lookupLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many citation lookup requests. Please wait a minute.'
});

// Public citation / plate lookup (rate-limited)
router.get('/lookup', lookupLimiter, lookupFineStatus);

router.use(protect);

router.route('/')
  .get(getFines)
  .post(authorize('officer', 'admin'), createDirectFine);

router.get('/:id', getFineById);
router.post('/:id/pay', payFine);

export default router;
