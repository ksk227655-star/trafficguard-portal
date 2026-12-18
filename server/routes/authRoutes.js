import express from 'express';
import {
  registerUser,
  loginUser,
  loginAdmin,
  getUserProfile,
  updateUserProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter, noStoreAuth } from '../middleware/securityMiddleware.js';

const router = express.Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many authentication attempts from this network. Please wait 15 minutes.'
});

router.use(noStoreAuth);

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/admin-login', authLimiter, loginAdmin);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

export default router;
