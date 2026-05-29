import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';
import { verifyPassword, hashPassword } from '../utils/hash';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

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

    const token = jwt.sign(
      { userId: user.id, mobileNumber: user.mobileNumber },
      process.env.JWT_SECRET || 'fallback-secret-ecashhub',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      token,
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
        mobileNumber: user.mobileNumber,
        otpCode,
        expiresAt,
        isUsed: false,
      },
    });

    // Log the OTP for testing purposes
    console.log(`[Auth] OTP for ${user.mobileNumber}: ${otpCode}`);

    // Bypass actual SMS sending for now as requested
    // const messageText = `ECashHub: Your verification code is ${otpCode}. Valid for 5 minutes.`;
    // const success = await sendSms(user.mobileNumber, messageText);

    // Simulate successful SMS
    const success = true;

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
        mobileNumber: user.mobileNumber,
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

    // Do not mark OTP as used here; it will be marked as used in reset-password


    console.log(`[Auth] OTP verified for ${user.mobileNumber}: ${otpCode}`);
    return res.status(200).json({ success: true, message: 'OTP verified successfully' });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/change-password ──────────────────────────────────────── //

router.post('/change-password', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { oldPassword, newPassword } = req.body as {
      oldPassword?: string;
      newPassword?: string;
    };

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ status: 'fail', message: 'oldPassword and newPassword are required' });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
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

// ─── POST /api/auth/reset-password (Forgot Password) ─────────────────────── //

router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, otpCode, newPassword } = req.body as {
      mobileNumber?: string;
      otpCode?: string;
      newPassword?: string;
    };

    if (!mobileNumber || !otpCode || !newPassword) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber, otpCode, and newPassword are required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const user = await prisma.user.findUnique({
      where: { mobileNumber: normalizedInput },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    // Verify OTP first
    const activeOtp = await prisma.otpCode.findFirst({
      where: {
        mobileNumber: user.mobileNumber,
        otpCode,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!activeOtp) {
      return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP code' });
    }

    // Mark OTP as used
    await prisma.otpCode.update({
      where: { id: activeOtp.id },
      data: { isUsed: true },
    });

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(newPassword) },
    });

    // Create password reset AuthLog entry
    await prisma.authLog.create({
      data: {
        userId: user.id,
        eventType: 'PASSWORD_RESET',
        mobileNumber: user.mobileNumber,
        notes: 'Password reset via OTP',
      },
    });

    console.log(`[Auth] Password reset successfully for ${user.mobileNumber}`);
    return res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/register/send-otp ────────────────────────────────────── //

router.post('/register/send-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber } = req.body as { mobileNumber?: string };

    if (!mobileNumber) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber is required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const existingUser = await prisma.user.findUnique({
      where: { mobileNumber: normalizedInput },
    });

    if (existingUser) {
      return res.status(400).json({ status: 'fail', message: 'Mobile number is already registered' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5);

    await prisma.otpCode.create({
      data: {
        mobileNumber: normalizedInput,
        otpCode,
        expiresAt,
        isUsed: false,
      },
    });

    console.log(`[Auth/Register] OTP for ${normalizedInput}: ${otpCode}`);

    return res.status(200).json({ success: true, message: 'OTP sent successfully' });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/register/verify-otp ──────────────────────────────────── //

router.post('/register/verify-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, otpCode } = req.body as { mobileNumber?: string; otpCode?: string };

    if (!mobileNumber || !otpCode) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber and otpCode are required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);

    const activeOtp = await prisma.otpCode.findFirst({
      where: {
        mobileNumber: normalizedInput,
        otpCode,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!activeOtp) {
      return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP code' });
    }

    // Do not mark as used here, wait for /register
    console.log(`[Auth/Register] OTP verified for ${normalizedInput}: ${otpCode}`);
    return res.status(200).json({ success: true, message: 'OTP verified successfully' });
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/auth/register ─────────────────────────────────────────────── //

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mobileNumber, otpCode, fullName, password } = req.body as {
      mobileNumber?: string;
      otpCode?: string;
      fullName?: string;
      password?: string;
    };

    if (!mobileNumber || !otpCode || !fullName || !password) {
      return res.status(400).json({ status: 'fail', message: 'mobileNumber, otpCode, fullName, and password are required' });
    }

    const normalizedInput = normalizePhone(mobileNumber);
    const existingUser = await prisma.user.findUnique({
      where: { mobileNumber: normalizedInput },
    });

    if (existingUser) {
      return res.status(400).json({ status: 'fail', message: 'Mobile number is already registered' });
    }

    // Verify OTP again
    const activeOtp = await prisma.otpCode.findFirst({
      where: {
        mobileNumber: normalizedInput,
        otpCode,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!activeOtp) {
      return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP code' });
    }

    // Hash password and create user
    const newUser = await prisma.user.create({
      data: {
        mobileNumber: normalizedInput,
        fullName: fullName.trim(),
        passwordHash: hashPassword(password),
        storeName: `${fullName.trim()}'s E-Cash Hub`,
      },
    });

    // Mark OTP as used and link to user
    await prisma.otpCode.update({
      where: { id: activeOtp.id },
      data: { isUsed: true, userId: newUser.id },
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: newUser.id, mobileNumber: newUser.mobileNumber },
      process.env.JWT_SECRET || 'fallback-secret-ecashhub',
      { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any }
    );

    // Create auth log
    await prisma.authLog.create({
      data: {
        userId: newUser.id,
        eventType: 'REGISTRATION',
        mobileNumber: newUser.mobileNumber,
        notes: 'User registered via OTP',
      },
    });

    console.log(`[Auth/Register] User created successfully: ${newUser.mobileNumber}`);
    return res.status(201).json({ success: true, token, message: 'Account created successfully' });
  } catch (err) {
    return next(err);
  }
});

export default router;
