import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { mockApi } from '@/services/api';

import {
  validatePhone,
  validateOtp,
  enforcePhonePrefix,
  normalizePhoneToE164,
} from '@/utils/validation';

// ============================================================
// useRegister — Form state & handlers for the Register screen
// ============================================================

export interface RegisterErrors {
  phone?: string;
  otp?: string;
  api?: string;
}

export default function useRegister() {
  const router = useRouter();

  // ── Form state ───────────────────────────────────
  const [phoneNumber, setPhoneNumberRaw] = useState('+63');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errors, setErrors] = useState<RegisterErrors>({});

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
    setErrors((prev) => ({ ...prev, phone: undefined, api: undefined }));
  }, []);

  // ── Clear error on OTP change ────────────────────
  const setOtpWithClear = useCallback((value: string) => {
    setOtp(value);
    setErrors((prev) => ({ ...prev, otp: undefined, api: undefined }));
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

      // Call registration-specific send-otp endpoint
      await mockApi.registerSendOtp(normalizedPhone);
      console.log('[useRegister] sendOtp successful:', { phone: normalizedPhone });

      setCodeSent(true);
      startCooldown();
    } catch (error) {
      console.error('[useRegister] Send code failed:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to send OTP';
      setErrors((prev) => ({ ...prev, api: message }));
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

      // Call registration-specific verify-otp endpoint
      await mockApi.registerVerifyOtp(normalizedPhone, otp);
      console.log('[useRegister] verifyOtp successful:', { phone: normalizedPhone, otp });

      // Navigate to Setup screen, passing phone and otp so it can complete registration
      router.push(`/setup?phone=${encodeURIComponent(normalizedPhone)}&otp=${encodeURIComponent(otp)}`);
    } catch (error) {
      console.error('[useRegister] OTP verification failed:', error);
      const message =
        error instanceof Error ? error.message : 'Invalid OTP';
      setErrors((prev) => ({ ...prev, api: message }));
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
