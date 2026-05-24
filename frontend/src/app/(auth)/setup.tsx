import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import AuthBaseLayout from '@/components/layout/AuthBaseLayout';
import AuthTextInput from '@/components/ui/AuthTextInput';
import AuthButton from '@/components/ui/AuthButton';
import useSetup from './hooks/useSetup';

import { Space, FontSize, FontWeight } from '@/constants/tokens';

// ============================================================
// Setup Screen — SETUP YOUR ACCOUNT
// ============================================================

export default function SetupScreen() {
  const {
    username,
    setUsername,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    showConfirmPassword,
    loading,
    errors,
    handleCreateAccount,
    navigateToLogin,
  } = useSetup();

  return (
    <AuthBaseLayout
      heading="SETUP YOUR ACCOUNT"
      footerText="Already have an account?"
      footerLinkText="Login Now"
      onFooterLinkPress={navigateToLogin}
    >
      {/* ── Username ──────────────────────────────── */}
      <AuthTextInput
        label="Username"
        value={username}
        onChangeText={setUsername}
        placeholder="Enter your username"
        autoCapitalize="none"
        errorMessage={errors.username}
      />

      {/* ── Password ──────────────────────────────── */}
      <AuthTextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        showToggle
        errorMessage={errors.password}
      />

      {/* ── Confirm Password ──────────────────────── */}
      <AuthTextInput
        label="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter your password"
        showToggle
        errorMessage={errors.confirmPassword}
      />

      {/* ── API Error ──────────────────────────────── */}
      {errors.api ? (
        <View style={styles.apiErrorBanner}>
          <Text style={styles.apiErrorText}>{errors.api}</Text>
        </View>
      ) : null}

      {/* ── Create Account Button ─────────────────── */}
      <AuthButton
        title="CREATE YOUR ACCOUNT"
        onPress={handleCreateAccount}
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
