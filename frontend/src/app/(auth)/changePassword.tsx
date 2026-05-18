import React from 'react';
import { StyleSheet } from 'react-native';

import AuthBaseLayout from '@/components/layout/AuthBaseLayout';
import AuthTextInput from '@/components/ui/AuthTextInput';
import AuthButton from '@/components/ui/AuthButton';
import useChangePassword from './hooks/useChangePassword';

import { Space } from '@/constants/tokens';

// ============================================================
// Change Password Screen — CHANGE YOUR PASSWORD
// ============================================================

export default function ChangePasswordScreen() {
  const {
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showNewPassword,
    showConfirmPassword,
    loading,
    errors,
    handleChangePassword,
  } = useChangePassword();

  return (
    <AuthBaseLayout
      heading="CHANGE YOUR PASSWORD"
    >
      {/* ── New Password ──────────────────────────── */}
      <AuthTextInput
        label="New Password"
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder="Enter new password"
        showToggle
        errorMessage={errors.newPassword}
      />

      {/* ── Confirm Password ──────────────────────── */}
      <AuthTextInput
        label="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter new password"
        showToggle
        errorMessage={errors.confirmPassword}
      />

      {/* ── Change Password Button ────────────────── */}
      <AuthButton
        title="CHANGE PASSWORD"
        onPress={handleChangePassword}
        loading={loading}
        style={styles.actionButton}
      />
    </AuthBaseLayout>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  actionButton: {
    marginTop: Space.lg,
  },
});
