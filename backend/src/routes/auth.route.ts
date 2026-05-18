import { Router } from 'express';
import {
  register,
  login,
  logout,
  refresh,
  verifyEmail,
  resendVerification,
  requestPasswordReset,
  resetPassword,
} from '../controllers/auth.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';

const router = Router();

// ─── Registration & Verification ─────────────────────────────────────────────
router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);

// ─── Session ──────────────────────────────────────────────────────────────────
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticateJWT, logout);

// ─── Password Recovery ────────────────────────────────────────────────────────
router.post('/recover/request', requestPasswordReset);
router.post('/recover/reset', resetPassword);

export default router;
