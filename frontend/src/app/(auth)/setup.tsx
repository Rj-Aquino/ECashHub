import React from 'react';
import { StyleSheet } from 'react-native';

import AuthBaseLayout from '@/components/layout/AuthBaseLayout';
import AuthTextInput from '@/components/ui/AuthTextInput';
import AuthButton from '@/components/ui/AuthButton';
import useSetup from './hooks/useSetup';

import { Space } from '@/constants/tokens';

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
});
