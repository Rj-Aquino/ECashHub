import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import AuthBaseLayout from '@/components/layout/AuthBaseLayout';
import AuthTextInput from '@/components/ui/AuthTextInput';
import AuthButton from '@/components/ui/AuthButton';
import useChangePassword from './hooks/useChangePassword';

import { Space, FontSize, FontWeight } from '@/constants/tokens';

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

      {/* ── API Error ──────────────────────────────── */}
      {errors.api ? (
        <View style={styles.apiErrorBanner}>
          <Text style={styles.apiErrorText}>{errors.api}</Text>
        </View>
      ) : null}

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
  apiErrorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 8,
    paddingVertical: Space.sm,
    paddingHorizontal: Space.md,
  },
  apiErrorText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.medium,
    color: '#EF4444',
    textAlign: 'center' as const,
  },
});
