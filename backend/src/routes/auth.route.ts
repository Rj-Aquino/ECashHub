import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { verifyPassword, hashPassword } from '../utils/hash';
import { sendSms } from '../services/vonage.service';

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

// ─── POST /api/auth/login ─────────────────────────────────────────────────── //

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, password } = req.body as {
      mobileNumber?: string;
      password?: string;
    };

    if (!mobileNumber || !password) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber and password are required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const user = await prisma.user.findUnique({
      where: { mobileNumber: normalizedInput },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Create login AuthLog entry
    await prisma.authLog.create({
      data: {
        userId: user.id,
        eventType: 'LOGIN_SUCCESS',
        mobileNumber: user.mobileNumber,
        notes: 'Successfully logged in via mobile number and password',
      },
    });

    return res.status(200).json({
      success: true,
      token: 'hardcoded-jwt-token-ecashhub-12345',
    });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/send-otp ──────────────────────────────────────────────── //

router.post('/send-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber } = req.body as { mobileNumber?: string };

    if (!mobileNumber) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber is required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const user = await prisma.user.findUnique({
      where: { mobileNumber: normalizedInput },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found with this mobile number' });
    }

    // Generate random 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5); // 5-minute validity

    // Save to OtpCode table
    await prisma.otpCode.create({
      data: {
        userId: user.id,
        otpCode,
        expiresAt,
        isUsed: false,
      },
    });

    // Send SMS via Vonage
    const messageText = `ECashHub: Your verification code is ${otpCode}. Valid for 5 minutes.`;
    const success = await sendSms(user.mobileNumber, messageText);

    if (success) {
      return res.status(200).json({ success: true, message: 'OTP sent successfully' });
    } else {
      return res.status(500).json({ status: 'fail', message: 'Failed to send OTP via SMS' });
    }
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/verify-otp ────────────────────────────────────────────── //

router.post('/verify-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, otpCode } = req.body as {
      mobileNumber?: string;
      otpCode?: string;
    };

    if (!mobileNumber || !otpCode) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber and otpCode are required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const user = await prisma.user.findUnique({
      where: { mobileNumber: normalizedInput },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    // Query active unused and non-expired OTP codes
    const activeOtp = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        otpCode,
        isUsed: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!activeOtp) {
      return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP code' });
    }

    // Mark the OTP as used
    await prisma.otpCode.update({
      where: { id: activeOtp.id },
      data: { isUsed: true },
    });

    console.log(`[Auth] OTP verified for ${user.mobileNumber}: ${otpCode}`);
    return res.status(200).json({ success: true, message: 'OTP verified successfully' });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/change-password ──────────────────────────────────────── //

router.post('/change-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { oldPassword, newPassword } = req.body as {
      oldPassword?: string;
      newPassword?: string;
    };

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ status: 'fail', message: 'oldPassword and newPassword are required' });
    }

    // Since auth is currently session-less/simulated, we fetch the first user
    const user = await prisma.user.findFirst({
      where: { deletedAt: null },
    });
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    if (!verifyPassword(oldPassword, user.passwordHash)) {
      return res.status(400).json({ status: 'fail', message: 'Incorrect old password' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(newPassword) },
    });

    // Create password change AuthLog entry
    await prisma.authLog.create({
      data: {
        userId: user.id,
        eventType: 'PASSWORD_RESET',
        mobileNumber: user.mobileNumber,
        notes: 'Password was updated successfully',
      },
    });

    console.log('[Auth] Password changed in database');
    return res.status(200).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
