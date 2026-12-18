import express from 'express';
import {
  createReport,
  getReports,
  getReportById,
  claimReport,
  verifyOrRejectReport
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadEvidence } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getReports)
  .post(uploadEvidence.array('evidence', 4), createReport);

router.get('/:id', getReportById);
router.patch('/:id/claim', authorize('officer', 'supervisor', 'admin'), claimReport);
router.patch('/:id/verify', authorize('officer', 'supervisor', 'admin'), verifyOrRejectReport);

export default router;
