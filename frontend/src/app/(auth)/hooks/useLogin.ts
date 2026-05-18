import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';

import {
  validatePhone,
  validatePassword,
  enforcePhonePrefix,
  normalizePhoneToE164,
} from '@/utils/validation';

// ============================================================
// useLogin — Form state & handlers for the Login screen
// ============================================================

export interface LoginErrors {
  phone?: string;
  password?: string;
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
    setErrors((prev) => ({ ...prev, phone: undefined }));
  }, []);

  // ── Clear error on password change ───────────────
  const setPasswordWithClear = useCallback((value: string) => {
    setPassword(value);
    setErrors((prev) => ({ ...prev, password: undefined }));
  }, []);

  // ── Handlers ─────────────────────────────────────

  const handleLogin = useCallback(async () => {
    // Validate all fields
    const phoneError = validatePhone(phoneNumber);
    const passwordError = validatePassword(password);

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

      // ── TODO: Replace with actual API call ──────────
      // const response = await api.post('/auth/login', {
      //   mobileNumber: normalizedPhone,
      //   password,
      // });
      // const { token } = response.data;
      // await SecureStore.setItemAsync('authToken', token);
      // ────────────────────────────────────────────────

      console.log('[useLogin] handleLogin:', { phone: normalizedPhone, password });

      // Navigate to the main app after successful login
      router.replace('/(tabs)');
    } catch (error) {
      console.error('[useLogin] Login failed:', error);
      // TODO: toast.error('Invalid credentials');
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
