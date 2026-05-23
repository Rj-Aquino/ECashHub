import { Router } from 'express';
import {
  sendOtp,
  verifyOtp,
  register,
  login,
  refresh,
  logout,
  forgotPasswordSendOtp,
  forgotPasswordVerifyOtp,
  forgotPasswordReset,
} from '../controllers/auth.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';

const router = Router();

// ─── Registration & Verification ─────────────────────────────────────────────
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/register', register);

// ─── Session ──────────────────────────────────────────────────────────────────
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticateJWT, logout);

// ─── Password Recovery ────────────────────────────────────────────────────────
router.post('/forgot-password/send-otp', forgotPasswordSendOtp);
router.post('/forgot-password/verify-otp', forgotPasswordVerifyOtp);
router.post('/forgot-password/reset', forgotPasswordReset);

export default router;
