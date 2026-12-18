import express from 'express';
import {
  createDispute,
  getDisputes,
  resolveDispute
} from '../controllers/disputeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadEvidence } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getDisputes)
  .post(uploadEvidence.array('evidence', 3), createDispute);

router.patch('/:id/resolve', authorize('officer', 'supervisor', 'finance', 'admin'), resolveDispute);

export default router;
