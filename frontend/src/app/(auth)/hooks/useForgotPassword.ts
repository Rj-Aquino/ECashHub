import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';

import {
  validatePhone,
  validateOtp,
  enforcePhonePrefix,
  normalizePhoneToE164,
} from '@/utils/validation';

// ============================================================
// useForgotPassword — Form state & handlers for Forgot Password
// ============================================================

export interface ForgotPasswordErrors {
  phone?: string;
  otp?: string;
}

export default function useForgotPassword() {
  const router = useRouter();

  // ── Form state ───────────────────────────────────
  const [phoneNumber, setPhoneNumberRaw] = useState('+63');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errors, setErrors] = useState<ForgotPasswordErrors>({});

  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Cleanup cooldown timer on unmount ─────────────
  useEffect(() => {
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, []);

  const toggleShowOtp = useCallback(() => {
    setShowOtp((prev) => !prev);
  }, []);

  // ── Phone input with real-time +63 enforcement ───
  const setPhoneNumber = useCallback((raw: string) => {
    setPhoneNumberRaw(enforcePhonePrefix(raw));
    setErrors((prev) => ({ ...prev, phone: undefined }));
  }, []);

  // ── Clear error on OTP change ────────────────────
  const setOtpWithClear = useCallback((value: string) => {
    setOtp(value);
    setErrors((prev) => ({ ...prev, otp: undefined }));
  }, []);

  // ── Start cooldown timer ─────────────────────────
  const startCooldown = useCallback(() => {
    setCooldown(60);

    if (cooldownRef.current) clearInterval(cooldownRef.current);

    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) clearInterval(cooldownRef.current);
          cooldownRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // ── Handlers ─────────────────────────────────────

  const handleSendCode = useCallback(async () => {
    // Validate phone before sending
    const phoneError = validatePhone(phoneNumber);

    if (phoneError) {
      setErrors({ phone: phoneError });
      return;
    }

    try {
      const normalizedPhone = normalizePhoneToE164(phoneNumber);

      // ── TODO: Replace with actual API call ──────────
      // await api.post('/auth/forgot-password/send-otp', {
      //   mobileNumber: normalizedPhone,
      // });
      // ────────────────────────────────────────────────

      console.log('[useForgotPassword] handleSendCode:', { phone: normalizedPhone });

      setCodeSent(true);
      startCooldown();

      // TODO: toast.success('OTP sent to your phone number!');
    } catch (error) {
      console.error('[useForgotPassword] Send code failed:', error);
      // TODO: toast.error('Failed to send OTP');
    }
  }, [phoneNumber, startCooldown]);

  const handleNext = useCallback(async () => {
    // Validate all fields
    const phoneError = validatePhone(phoneNumber);
    const otpError = validateOtp(otp);

    if (phoneError || otpError) {
      setErrors({
        phone: phoneError ?? undefined,
        otp: otpError ?? undefined,
      });
      return;
    }

    setLoading(true);

    try {
      const normalizedPhone = normalizePhoneToE164(phoneNumber);

      // ── TODO: Replace with actual API call ──────────
      // await api.post('/auth/forgot-password/verify-otp', {
      //   mobileNumber: normalizedPhone,
      //   otpCode: otp,
      // });
      // ────────────────────────────────────────────────

      console.log('[useForgotPassword] handleNext:', { phone: normalizedPhone, otp });

      // Navigate to Change Password screen
      router.push('/changePassword');
    } catch (error) {
      console.error('[useForgotPassword] OTP verification failed:', error);
      // TODO: toast.error('Invalid OTP');
    } finally {
      setLoading(false);
    }
  }, [phoneNumber, otp, router]);

  const navigateToLogin = useCallback(() => {
    router.push('/login');
  }, [router]);

  return {
    // State
    phoneNumber,
    setPhoneNumber,
    otp,
    setOtp: setOtpWithClear,
    showOtp,
    toggleShowOtp,
    loading,
    codeSent,
    cooldown,
    errors,

    // Handlers
    handleSendCode,
    handleNext,
    navigateToLogin,
  };
}
