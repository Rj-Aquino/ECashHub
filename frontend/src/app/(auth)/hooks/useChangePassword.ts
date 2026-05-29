import { useState, useCallback } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { mockApi } from '@/services/api';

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
  api?: string;
}

export default function useChangePassword() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone: string; otp: string }>();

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
    setErrors((prev) => ({ ...prev, newPassword: undefined, api: undefined }));
  }, []);

  const setConfirmPasswordWithClear = useCallback((value: string) => {
    setConfirmPassword(value);
    setErrors((prev) => ({ ...prev, confirmPassword: undefined, api: undefined }));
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
      if (!params.phone || !params.otp) {
        throw new Error('Missing phone number or OTP. Please restart the password reset process.');
      }

      // Call API to reset password using OTP
      await mockApi.resetPassword(params.phone, params.otp, newPassword);
      console.log('[useChangePassword] Password reset successful');

      // TODO: toast.success('Password changed successfully!');

      // Navigate back to login after successful password change
      router.replace('/login');
    } catch (error) {
      console.error('[useChangePassword] Password change failed:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to change password';
      setErrors((prev) => ({ ...prev, api: message }));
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
