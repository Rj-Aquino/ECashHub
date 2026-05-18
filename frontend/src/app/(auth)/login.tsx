import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import AuthBaseLayout from '@/components/layout/AuthBaseLayout';
import AuthTextInput from '@/components/ui/AuthTextInput';
import AuthButton from '@/components/ui/AuthButton';
import useLogin from './hooks/useLogin';

import {
  AccentColors,
  TextColors,
  FontSize,
  FontWeight,
  Space,
} from '@/constants/tokens';

// ============================================================
// Login Screen — LOG INTO YOUR ACCOUNT
// ============================================================

export default function LoginScreen() {
  const {
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword,
    showPassword,
    loading,
    errors,
    handleLogin,
    navigateToRegister,
    navigateToForgotPassword,
  } = useLogin();

  return (
    <AuthBaseLayout
      heading="LOG INTO YOUR ACCOUNT"
      footerText="Don't have an account?"
      footerLinkText="Register Now"
      onFooterLinkPress={navigateToRegister}
    >
      {/* ── Phone Number ──────────────────────────── */}
      <AuthTextInput
        label="Phone Number (+63)"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        placeholder="+639XX XXX XXXX"
        keyboardType="phone-pad"
        errorMessage={errors.phone}
      />

      {/* ── Password ──────────────────────────────── */}
      <View>
        <AuthTextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          showToggle
          errorMessage={errors.password}
        />

        {/* Forgot Password link */}
        <Pressable
          onPress={navigateToForgotPassword}
          style={styles.forgotPasswordRow}
          hitSlop={8}
        >
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </Pressable>
      </View>

      {/* ── Login Button ──────────────────────────── */}
      <AuthButton
        title="LOGIN"
        onPress={handleLogin}
        loading={loading}
        style={styles.actionButton}
      />
    </AuthBaseLayout>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  forgotPasswordRow: {
    alignSelf: 'flex-end',
    marginTop: Space.sm,
  },
  forgotPasswordText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.medium,
    color: TextColors.secondary,
  },
  actionButton: {
    marginTop: Space.lg,
  },
});
