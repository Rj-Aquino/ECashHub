import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

// Helper to normalize phone number to E.164 PH format: +639XXXXXXXXX
function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 0) return '+63';

  let localPart = digits;
  if (digits.startsWith('63')) {
    localPart = digits.slice(2);
  } else if (digits.startsWith('0')) {
    localPart = digits.slice(1);
  }

  // Clamp to max 10 digits (PH mobile local part)
  localPart = localPart.slice(0, 10);
  return `+63${localPart}`;
}

// ─── Hardcoded seed data ─────────────────────────────────────────────────── //

type User = { mobileNumber: string; passwordHash: string };

const users: User[] = [
  { mobileNumber: '+639123456789', passwordHash: 'password123' },
];

// ─── POST /api/auth/login ─────────────────────────────────────────────────── //

router.post('/login', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, password } = req.body as {
      mobileNumber?: string;
      password?: string;
    };

    if (!mobileNumber || !password) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber and password are required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const found = users.find(
      (u) => normalizePhone(u.mobileNumber) === normalizedInput && u.passwordHash === password,
    );

    if (!found) {
      return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
    }

    return res.status(200).json({
      success: true,
      token: 'hardcoded-jwt-token-ecashhub-12345',
    });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/send-otp ──────────────────────────────────────────────── //

router.post('/send-otp', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber } = req.body as { mobileNumber?: string };

    if (!mobileNumber) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber is required' });
    }

    console.log(`[Auth] OTP sent to ${mobileNumber}`);
    return res.status(200).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/verify-otp ────────────────────────────────────────────── //

router.post('/verify-otp', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, otpCode } = req.body as {
      mobileNumber?: string;
      otpCode?: string;
    };

    if (!mobileNumber || !otpCode) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber and otpCode are required' });
    }

    console.log(`[Auth] OTP verified for ${mobileNumber}: ${otpCode}`);
    return res.status(200).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/change-password ──────────────────────────────────────── //

router.post('/change-password', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { oldPassword, newPassword } = req.body as {
      oldPassword?: string;
      newPassword?: string;
    };

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ status: 'fail', message: 'oldPassword and newPassword are required' });
    }

    console.log('[Auth] Password changed');
    return res.status(200).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
