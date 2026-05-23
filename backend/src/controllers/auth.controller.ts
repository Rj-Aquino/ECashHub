import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../utils/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { sendOtpSms, sendPasswordResetSms } from '../utils/sms';
import {
  registerSchema,
  loginSchema,
  sendOtpSchema,
  verifyOtpSchema,
  refreshTokenSchema,
  requestResetSchema,
  resetPasswordSchema,
} from '../utils/validation';
import { AuthEvent, OtpType, Role } from '@prisma/client';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// ─── Registration Flow (Phone OTP based) ─────────────────────────────────────

/**
 * Step 1: Send registration OTP
 */
export const sendOtp = async (req: Request, res: Response) => {
  try {
    const parsed = sendOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { mobileNumber } = parsed.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { mobileNumber },
    });

    if (existingUser) {
      return res.status(409).json({ error: 'User with this mobile number already exists' });
    }

    // Invalidate existing unused registration OTPs for this number
    await prisma.otpCode.updateMany({
      where: {
        mobileNumber,
        otpType: OtpType.MOBILE_VERIFICATION,
        isUsed: false,
      },
      data: { isUsed: true },
    });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.otpCode.create({
      data: {
        mobileNumber,
        otpCode: otp,
        otpType: OtpType.MOBILE_VERIFICATION,
        expiresAt,
      },
    });

    // Send SMS via SMS utility
    await sendOtpSms(mobileNumber, otp);

    await prisma.authLog.create({
      data: {
        eventType: AuthEvent.MOBILE_VERIFICATION_SENT,
        mobileNumber,
        ipAddress: req.ip,
      },
    });

    res.status(200).json({
      message: 'Verification code sent successfully.',
    });
  } catch (error) {
    console.error('Send registration OTP error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Step 2: Verify registration OTP
 */
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const parsed = verifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { mobileNumber, otpCode } = parsed.data;

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        mobileNumber,
        otpCode,
        otpType: OtpType.MOBILE_VERIFICATION,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    // Mark as used to signify successful verification for the registration step
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { isUsed: true },
    });

    await prisma.authLog.create({
      data: {
        eventType: AuthEvent.MOBILE_VERIFIED,
        mobileNumber,
        ipAddress: req.ip,
      },
    });

    res.status(200).json({ message: 'OTP verified successfully.' });
  } catch (error) {
    console.error('Verify registration OTP error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Step 3: Complete registration (Setup Screen)
 */
export const register = async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { username, mobileNumber, password } = parsed.data;

    // Check duplicates
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { mobileNumber }] },
    });

    if (existingUser) {
      await prisma.authLog.create({
        data: {
          eventType: AuthEvent.DUPLICATE_DETECTED,
          mobileNumber,
          notes: 'Attempted to register with existing username or mobile number',
        },
      });
      return res.status(409).json({ error: 'Username or mobile number already exists' });
    }

    // Check if the phone number OTP was verified within the last 15 minutes
    const verifiedOtp = await prisma.otpCode.findFirst({
      where: {
        mobileNumber,
        otpType: OtpType.MOBILE_VERIFICATION,
        isUsed: true,
        createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!verifiedOtp) {
      return res.status(400).json({ error: 'Mobile number has not been verified or verification has expired' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        username,
        mobileNumber,
        passwordHash,
        role: Role.STORE_OWNER,
        isMobileVerified: true,
      },
    });

    await prisma.authLog.create({
      data: {
        userId: newUser.id,
        eventType: AuthEvent.REGISTRATION,
        mobileNumber: newUser.mobileNumber,
        ipAddress: req.ip,
      },
    });

    // Issue tokens directly upon successful registration
    const accessToken = signAccessToken({ userId: newUser.id, role: newUser.role });
    const refreshToken = signRefreshToken({ userId: newUser.id, role: newUser.role });

    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7d
    await prisma.refreshToken.create({
      data: {
        tokenHash: hashToken(refreshToken),
        userId: newUser.id,
        expiresAt: refreshExpiresAt,
      },
    });

    res.status(201).json({
      message: 'Registration successful',
      accessToken,
      refreshToken,
      user: {
        id: newUser.id,
        username: newUser.username,
        mobileNumber: newUser.mobileNumber,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Complete registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Login & Session ─────────────────────────────────────────────────────────

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { mobileNumber, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { mobileNumber },
    });

    if (!user) {
      await prisma.authLog.create({
        data: {
          eventType: AuthEvent.LOGIN_FAILED,
          mobileNumber,
          ipAddress: req.ip,
          notes: 'User not found',
        },
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.isMobileVerified) {
      return res.status(403).json({
        error: 'Mobile number not verified. Please verify your mobile number before logging in.',
        code: 'MOBILE_NOT_VERIFIED',
      });
    }

    if (user.accountStatus !== 'ACTIVE') {
      await prisma.authLog.create({
        data: {
          userId: user.id,
          eventType: AuthEvent.LOGIN_FAILED,
          mobileNumber: user.mobileNumber,
          ipAddress: req.ip,
          notes: `Account is ${user.accountStatus}`,
        },
      });
      return res.status(403).json({ error: `Account is ${user.accountStatus.toLowerCase()}` });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await prisma.authLog.create({
        data: {
          userId: user.id,
          eventType: AuthEvent.LOGIN_FAILED,
          mobileNumber: user.mobileNumber,
          ipAddress: req.ip,
          notes: 'Invalid password',
        },
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Issue tokens
    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, role: user.role });

    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7d
    await prisma.refreshToken.create({
      data: {
        tokenHash: hashToken(refreshToken),
        userId: user.id,
        expiresAt: refreshExpiresAt,
      },
    });

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    await prisma.authLog.create({
      data: {
        userId: user.id,
        eventType: AuthEvent.LOGIN_SUCCESS,
        mobileNumber: user.mobileNumber,
        ipAddress: req.ip,
      },
    });

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        mobileNumber: user.mobileNumber,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const parsed = refreshTokenSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { refreshToken } = parsed.data;

    // Verify JWT signature
    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    // Look up hashed token in DB
    const tokenHash = hashToken(refreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!storedToken || storedToken.isRevoked || storedToken.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Refresh token has been revoked or expired' });
    }

    // Rotate tokens
    const newAccessToken = signAccessToken({ userId: payload.userId, role: payload.role });
    const newRefreshToken = signRefreshToken({ userId: payload.userId, role: payload.role });
    const newRefreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { tokenHash },
        data: { isRevoked: true },
      }),
      prisma.refreshToken.create({
        data: {
          tokenHash: hashToken(newRefreshToken),
          userId: payload.userId,
          expiresAt: newRefreshExpiresAt,
        },
      }),
      prisma.authLog.create({
        data: {
          userId: payload.userId,
          eventType: AuthEvent.TOKEN_REFRESH,
          ipAddress: req.ip,
        },
      }),
    ]);

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await prisma.refreshToken.updateMany({
        where: { tokenHash, isRevoked: false },
        data: { isRevoked: true },
      });
    }

    const userId = req.user?.userId;
    if (userId) {
      await prisma.authLog.create({
        data: {
          userId,
          eventType: AuthEvent.LOGOUT,
          ipAddress: req.ip,
        },
      });
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Password Recovery ───────────────────────────────────────────────────────

/**
 * Step 1: Send password reset OTP
 */
export const forgotPasswordSendOtp = async (req: Request, res: Response) => {
  try {
    const parsed = requestResetSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { mobileNumber } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { mobileNumber },
    });

    // Return generic/safe or clear response. For password recovery, clear check is better.
    if (!user) {
      return res.status(404).json({ error: 'User not found with this mobile number.' });
    }

    // Invalidate existing unused password reset OTPs for this user
    await prisma.otpCode.updateMany({
      where: {
        userId: user.id,
        otpType: OtpType.PASSWORD_RESET,
        isUsed: false,
      },
      data: { isUsed: true },
    });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.otpCode.create({
      data: {
        userId: user.id,
        otpCode: otp,
        otpType: OtpType.PASSWORD_RESET,
        expiresAt,
      },
    });

    // Send SMS
    await sendPasswordResetSms(mobileNumber, otp);

    res.json({ message: 'Verification code has been sent successfully.' });
  } catch (error) {
    console.error('Forgot password send OTP error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Step 2: Verify password reset OTP
 */
export const forgotPasswordVerifyOtp = async (req: Request, res: Response) => {
  try {
    const parsed = verifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { mobileNumber, otpCode } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { mobileNumber },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        otpCode,
        otpType: OtpType.PASSWORD_RESET,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      return res.status(400).json({ error: 'Invalid or expired OTP code.' });
    }

    // Mark OTP as used (verified)
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { isUsed: true },
    });

    res.json({ message: 'OTP verified successfully.' });
  } catch (error) {
    console.error('Verify password reset OTP error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Step 3: Reset password
 */
export const forgotPasswordReset = async (req: Request, res: Response) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { mobileNumber, otpCode, newPassword } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { mobileNumber },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Find the recently verified password reset OTP
    const verifiedOtp = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        otpCode,
        otpType: OtpType.PASSWORD_RESET,
        isUsed: true,
        createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!verifiedOtp) {
      return res.status(400).json({ error: 'Invalid reset attempt. Please verify OTP first.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      // Revoke all active refresh tokens on password reset
      prisma.refreshToken.updateMany({
        where: { userId: user.id, isRevoked: false },
        data: { isRevoked: true },
      }),
      prisma.authLog.create({
        data: {
          userId: user.id,
          eventType: AuthEvent.PASSWORD_RESET,
          mobileNumber: user.mobileNumber,
          ipAddress: req.ip,
        },
      }),
    ]);

    res.json({ message: 'Password has been reset successfully. Please log in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
