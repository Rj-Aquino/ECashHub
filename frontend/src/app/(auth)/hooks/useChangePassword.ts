import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';

import {
  validatePassword,
  validatePasswordMatch,
} from '@/utils/validation';

// ============================================================
// useChangePassword — Form state & handlers for Change Password
// ============================================================

export interface ChangePasswordErrors {
  newPassword?: string;
  confirmPassword?: string;
}

export default function useChangePassword() {
  const router = useRouter();

  // ── Form state ───────────────────────────────────
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ChangePasswordErrors>({});

  const toggleShowNewPassword = useCallback(() => {
    setShowNewPassword((prev) => !prev);
  }, []);

  const toggleShowConfirmPassword = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  // ── Clear errors on input change ─────────────────
  const setNewPasswordWithClear = useCallback((value: string) => {
    setNewPassword(value);
    setErrors((prev) => ({ ...prev, newPassword: undefined }));
  }, []);

  const setConfirmPasswordWithClear = useCallback((value: string) => {
    setConfirmPassword(value);
    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
  }, []);

  // ── Handlers ─────────────────────────────────────

  const handleChangePassword = useCallback(async () => {
    // Validate all fields
    const passwordError = validatePassword(newPassword);
    const confirmError = validatePasswordMatch(newPassword, confirmPassword);

    if (passwordError || confirmError) {
      setErrors({
        newPassword: passwordError ?? undefined,
        confirmPassword: confirmError ?? undefined,
      });
      return;
    }

    setLoading(true);

    try {
      // ── TODO: Replace with actual API call ──────────
      // await api.post('/auth/reset-password', {
      //   newPassword,
      //   confirmPassword,
      //   // resetToken should come from the forgot password flow
      // });
      // ────────────────────────────────────────────────

      console.log('[useChangePassword] handleChangePassword:', { newPassword, confirmPassword });

      // TODO: toast.success('Password changed successfully!');

      // Navigate back to login after successful password change
      router.replace('/login');
    } catch (error) {
      console.error('[useChangePassword] Password change failed:', error);
      // TODO: toast.error('Failed to change password');
    } finally {
      setLoading(false);
    }
  }, [newPassword, confirmPassword, router]);

  return {
    // State
    newPassword,
    setNewPassword: setNewPasswordWithClear,
    confirmPassword,
    setConfirmPassword: setConfirmPasswordWithClear,
    showNewPassword,
    toggleShowNewPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
    loading,
    errors,

    // Handlers
    handleChangePassword,
  };
}
