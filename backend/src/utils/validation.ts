import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  mobileNumber: z
    .string()
    .regex(/^09\d{9}$/, 'Invalid Philippine mobile number format. Expected format: 09XXXXXXXXX'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Mobile number or email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  identifier: z.string().min(1, 'Mobile number or email is required'),
  otpCode: z.string().length(6, 'OTP must be 6 digits'),
});

export const resendVerificationSchema = z.object({
  identifier: z.string().min(1, 'Mobile number or email is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const requestResetSchema = z.object({
  identifier: z.string().min(1, 'Mobile number or email is required'),
});

export const resetPasswordSchema = z.object({
  identifier: z.string().min(1, 'Mobile number or email is required'),
  otpCode: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters long'),
});
