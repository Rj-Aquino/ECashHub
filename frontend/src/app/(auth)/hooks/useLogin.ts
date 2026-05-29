import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { mockApi, setAuthToken, clearAuthToken } from '@/services/api';

import {
  validatePhone,
  validateRequired,
  enforcePhonePrefix,
  normalizePhoneToE164,
} from '@/utils/validation';

// ============================================================
// useLogin — Form state & handlers for the Login screen
// ============================================================

export interface LoginErrors {
  phone?: string;
  password?: string;
  api?: string;  // General API / credential errors
}

export default function useLogin() {
  const router = useRouter();

  // ── Form state ───────────────────────────────────
  const [phoneNumber, setPhoneNumberRaw] = useState('+63');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  // ── Phone input with real-time +63 enforcement ───
  const setPhoneNumber = useCallback((raw: string) => {
    setPhoneNumberRaw(enforcePhonePrefix(raw));
    setErrors((prev) => ({ ...prev, phone: undefined, api: undefined }));
  }, []);

  // ── Clear error on password change ───────────────
  const setPasswordWithClear = useCallback((value: string) => {
    setPassword(value);
    setErrors((prev) => ({ ...prev, password: undefined, api: undefined }));
  }, []);

  // ── Handlers ─────────────────────────────────────

  const handleLogin = useCallback(async () => {
    // Validate all fields
    const phoneError = validatePhone(phoneNumber);
    // On login, only check the password is non-empty (do NOT enforce complexity rules)
    const passwordError = validateRequired(password, 'Password');

    if (phoneError || passwordError) {
      setErrors({
        phone: phoneError ?? undefined,
        password: passwordError ?? undefined,
      });
      return;
    }

    setLoading(true);

    try {
      const normalizedPhone = normalizePhoneToE164(phoneNumber);

      // Call the centralized Mock API login endpoint
      const response = await mockApi.login(normalizedPhone, password);
      console.log('[useLogin] handleLogin successful');

      // Clear any existing token before storing the new one
      await clearAuthToken();

      // Store the auth token for subsequent requests
      await setAuthToken(response.token);

      // Navigate to the main app after successful login
      router.replace('/(tabs)/home');
    } catch (error) {
      console.error('[useLogin] Login failed:', error);
      const message =
        error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      setErrors((prev) => ({ ...prev, api: message }));
    } finally {
      setLoading(false);
    }
  }, [phoneNumber, password, router]);

  const navigateToRegister = useCallback(() => {
    router.push('/register');
  }, [router]);

  const navigateToForgotPassword = useCallback(() => {
    router.push('/forgotPassword');
  }, [router]);

  return {
    // State
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword: setPasswordWithClear,
    showPassword,
    toggleShowPassword,
    loading,
    errors,

    // Handlers
    handleLogin,
    navigateToRegister,
    navigateToForgotPassword,
  };
}