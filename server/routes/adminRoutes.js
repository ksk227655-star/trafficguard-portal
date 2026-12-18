import express from 'express';
import {
  getDashboardSummary,
  getUsers,
  createStaffUser,
  updateUserAssignment
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/summary', getDashboardSummary);
router.get('/users', authorize('admin'), getUsers);
router.post('/users', authorize('admin'), createStaffUser);
router.patch('/users/:id', authorize('admin'), updateUserAssignment);

export default router;
