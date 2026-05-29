import { useState, useCallback } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { mockApi } from '@/services/api';

import {
  validatePassword,
  validatePasswordMatch,
  validateRequired,
} from '@/utils/validation';

// ============================================================
// useSetup — Form state & handlers for the Setup screen
// ============================================================

export interface SetupErrors {
  fullName?: string;
  password?: string;
  confirmPassword?: string;
  api?: string;
}

export default function useSetup() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone: string; otp: string }>();

  // ── Form state ───────────────────────────────────
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<SetupErrors>({});

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const toggleShowConfirmPassword = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  // ── Clear errors on input change ─────────────────
  const setFullNameWithClear = useCallback((value: string) => {
    setFullName(value);
    setErrors((prev) => ({ ...prev, fullName: undefined, api: undefined }));
  }, []);

  const setPasswordWithClear = useCallback((value: string) => {
    setPassword(value);
    setErrors((prev) => ({ ...prev, password: undefined, api: undefined }));
  }, []);

  const setConfirmPasswordWithClear = useCallback((value: string) => {
    setConfirmPassword(value);
    setErrors((prev) => ({ ...prev, confirmPassword: undefined, api: undefined }));
  }, []);

  // ── Handlers ─────────────────────────────────────

  const handleCreateAccount = useCallback(async () => {
    // Validate all fields
    const fullNameError = validateRequired(fullName, 'Full Name');
    const passwordError = validatePassword(password);
    const confirmError = validatePasswordMatch(password, confirmPassword);

    if (fullNameError || passwordError || confirmError) {
      setErrors({
        fullName: fullNameError ?? undefined,
        password: passwordError ?? undefined,
        confirmPassword: confirmError ?? undefined,
      });
      return;
    }

    if (!params.phone || !params.otp) {
      setErrors({ api: 'Missing registration data. Please restart the registration process.' });
      return;
    }

    setLoading(true);

    try {
      // Call the real register endpoint
      const response = await mockApi.registerAccount(
        params.phone,
        params.otp,
        fullName.trim(),
        password,
      );
      console.log('[useSetup] handleCreateAccount successful');

      // Redirect to login — the user should log in with their new credentials
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('[useSetup] Account creation failed:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to create account';
      setErrors((prev) => ({ ...prev, api: message }));
    } finally {
      setLoading(false);
    }
  }, [fullName, password, confirmPassword, params, router]);

  const navigateToLogin = useCallback(() => {
    router.push('/login');
  }, [router]);

  return {
    // State
    fullName,
    setFullName: setFullNameWithClear,
    password,
    setPassword: setPasswordWithClear,
    confirmPassword,
    setConfirmPassword: setConfirmPasswordWithClear,
    showPassword,
    toggleShowPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
    loading,
    errors,

    // Handlers
    handleCreateAccount,
    navigateToLogin,
  };
}
