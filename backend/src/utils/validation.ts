import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters'),
  mobileNumber: z
    .string()
    .regex(/^09\d{9}$/, 'Invalid Philippine mobile number format. Expected format: 09XXXXXXXXX'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const loginSchema = z.object({
  mobileNumber: z.string().regex(/^09\d{9}$/, 'Invalid Philippine mobile number format.'),
  password: z.string().min(1, 'Password is required'),
});

export const sendOtpSchema = z.object({
  mobileNumber: z.string().regex(/^09\d{9}$/, 'Invalid Philippine mobile number format.'),
});

export const verifyOtpSchema = z.object({
  mobileNumber: z.string().regex(/^09\d{9}$/, 'Invalid Philippine mobile number format.'),
  otpCode: z.string().length(6, 'OTP must be 6 digits'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const requestResetSchema = z.object({
  mobileNumber: z.string().regex(/^09\d{9}$/, 'Invalid Philippine mobile number format.'),
});

export const resetPasswordSchema = z.object({
  mobileNumber: z.string().regex(/^09\d{9}$/, 'Invalid Philippine mobile number format.'),
  otpCode: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters long'),
});
