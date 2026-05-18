import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';

import {
  validateUsername,
  validatePassword,
  validatePasswordMatch,
} from '@/utils/validation';

// ============================================================
// useSetup — Form state & handlers for the Setup screen
// ============================================================

export interface SetupErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

export default function useSetup() {
  const router = useRouter();

  // ── Form state ───────────────────────────────────
  const [username, setUsername] = useState('');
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
  const setUsernameWithClear = useCallback((value: string) => {
    setUsername(value);
    setErrors((prev) => ({ ...prev, username: undefined }));
  }, []);

  const setPasswordWithClear = useCallback((value: string) => {
    setPassword(value);
    setErrors((prev) => ({ ...prev, password: undefined }));
  }, []);

  const setConfirmPasswordWithClear = useCallback((value: string) => {
    setConfirmPassword(value);
    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
  }, []);

  // ── Handlers ─────────────────────────────────────

  const handleCreateAccount = useCallback(async () => {
    // Validate all fields
    const usernameError = validateUsername(username);
    const passwordError = validatePassword(password);
    const confirmError = validatePasswordMatch(password, confirmPassword);

    if (usernameError || passwordError || confirmError) {
      setErrors({
        username: usernameError ?? undefined,
        password: passwordError ?? undefined,
        confirmPassword: confirmError ?? undefined,
      });
      return;
    }

    setLoading(true);

    try {
      // ── TODO: Replace with actual API call ──────────
      // const response = await api.post('/auth/register', {
      //   fullName: username,
      //   password,
      //   confirmPassword,
      // });
      // const { token } = response.data;
      // await SecureStore.setItemAsync('authToken', token);
      // ────────────────────────────────────────────────

      console.log('[useSetup] handleCreateAccount:', { username, password, confirmPassword });

      // Navigate to the main app after successful account creation
      router.replace('/(tabs)');
    } catch (error) {
      console.error('[useSetup] Account creation failed:', error);
      // TODO: toast.error('Failed to create account');
    } finally {
      setLoading(false);
    }
  }, [username, password, confirmPassword, router]);

  const navigateToLogin = useCallback(() => {
    router.push('/login');
  }, [router]);

  return {
    // State
    username,
    setUsername: setUsernameWithClear,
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
