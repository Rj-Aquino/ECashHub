import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../utils/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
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

// ─── Register ────────────────────────────────────────────────────────────────

export const register = async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { fullName, mobileNumber, email, password } = parsed.data;

    // Check duplicates
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { mobileNumber }] },
    });

    if (existingUser) {
      await prisma.authLog.create({
        data: {
          eventType: AuthEvent.DUPLICATE_DETECTED,
          mobileNumber,
          notes: 'Attempted to register with existing email or mobile',
        },
      });
      return res.status(409).json({ error: 'User with this email or mobile number already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        fullName,
        mobileNumber,
        email,
        passwordHash,
        role: Role.STORE_OWNER,
        isEmailVerified: false,
      },
    });

    // Generate email verification OTP
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.otpCode.create({
      data: {
        userId: newUser.id,
        otpCode: otp,
        otpType: OtpType.EMAIL_VERIFICATION,
        expiresAt,
      },
    });

    // Send verification email
    await sendVerificationEmail(email, otp);

    await prisma.authLog.create({
      data: {
        userId: newUser.id,
        eventType: AuthEvent.EMAIL_VERIFICATION_SENT,
        mobileNumber: newUser.mobileNumber,
        ipAddress: req.ip,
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

    res.status(201).json({
      message: 'Registration successful. Please check your email to verify your account.',
      userId: newUser.id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Verify Email ─────────────────────────────────────────────────────────────

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { identifier, otpCode } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { mobileNumber: identifier }] },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid identifier or OTP' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        otpCode,
        otpType: OtpType.EMAIL_VERIFICATION,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      }),
      prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
      }),
      prisma.authLog.create({
        data: {
          userId: user.id,
          eventType: AuthEvent.EMAIL_VERIFIED,
          mobileNumber: user.mobileNumber,
          ipAddress: req.ip,
        },
      }),
    ]);

    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Resend Verification ──────────────────────────────────────────────────────

export const resendVerification = async (req: Request, res: Response) => {
  try {
    const parsed = resendVerificationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { identifier } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { mobileNumber: identifier }] },
    });

    // Generic response to avoid user enumeration
    if (!user || user.isEmailVerified) {
      return res.json({ message: 'If the account exists and is unverified, a new code has been sent.' });
    }

    // Invalidate existing unused verification OTPs
    await prisma.otpCode.updateMany({
      where: {
        userId: user.id,
        otpType: OtpType.EMAIL_VERIFICATION,
        isUsed: false,
      },
      data: { isUsed: true },
    });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.otpCode.create({
      data: {
        userId: user.id,
        otpCode: otp,
        otpType: OtpType.EMAIL_VERIFICATION,
        expiresAt,
      },
    });

    await sendVerificationEmail(user.email, otp);

    await prisma.authLog.create({
      data: {
        userId: user.id,
        eventType: AuthEvent.EMAIL_VERIFICATION_SENT,
        mobileNumber: user.mobileNumber,
        ipAddress: req.ip,
        notes: 'Resend requested',
      },
    });

    res.json({ message: 'If the account exists and is unverified, a new code has been sent.' });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { identifier, password } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { mobileNumber: identifier }] },
    });

    if (!user) {
      await prisma.authLog.create({
        data: {
          eventType: AuthEvent.LOGIN_FAILED,
          mobileNumber: identifier,
          ipAddress: req.ip,
          notes: 'User not found',
        },
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Block unverified accounts
    if (!user.isEmailVerified) {
      return res.status(403).json({
        error: 'Email not verified. Please verify your email before logging in.',
        code: 'EMAIL_NOT_VERIFIED',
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

    // Store hashed refresh token in DB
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
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Refresh Token ────────────────────────────────────────────────────────────

export const refresh = async (req: Request, res: Response) => {
  try {
    const parsed = refreshTokenSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { refreshToken } = parsed.data;

    // Verify JWT signature first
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

    // Rotate: revoke old, issue new refresh token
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

// ─── Logout ───────────────────────────────────────────────────────────────────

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

// ─── Request Password Reset ───────────────────────────────────────────────────

export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const parsed = requestResetSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { identifier } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { mobileNumber: identifier }] },
    });

    // Generic response to prevent user enumeration
    if (!user) {
      return res.json({ message: 'If the account exists, a reset code has been sent to your email.' });
    }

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

    // Send password reset email
    await sendPasswordResetEmail(user.email, otp);

    res.json({ message: 'If the account exists, a reset code has been sent to your email.' });
  } catch (error) {
    console.error('Request reset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.format() });
    }

    const { identifier, otpCode, newPassword } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { mobileNumber: identifier }] },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid OTP or identifier' });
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
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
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
