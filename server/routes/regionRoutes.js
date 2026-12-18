import express from 'express';
import { getRegions, createRegion, updateRegion } from '../controllers/regionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getRegions);
router.post('/', protect, authorize('admin'), createRegion);
router.put('/:id', protect, authorize('admin'), updateRegion);

export default router;
