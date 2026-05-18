import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import AuthBaseLayout from '@/components/layout/AuthBaseLayout';
import AuthTextInput from '@/components/ui/AuthTextInput';
import AuthButton from '@/components/ui/AuthButton';
import useForgotPassword from './hooks/useForgotPassword';

import {
  AccentColors,
  TextColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
  SurfaceColors,
} from '@/constants/tokens';

// ============================================================
// Forgot Password Screen — FORGOT YOUR PASSWORD?
// ============================================================

export default function ForgotPasswordScreen() {
  const {
    phoneNumber,
    setPhoneNumber,
    otp,
    setOtp,
    showOtp,
    loading,
    codeSent,
    cooldown,
    errors,
    handleSendCode,
    handleNext,
    navigateToLogin,
  } = useForgotPassword();

  // ── "Send Code" button rendered inside the phone input ──
  const sendCodeButton = (
    <Pressable
      onPress={handleSendCode}
      disabled={cooldown > 0}
      style={[
        styles.sendCodeButton,
        cooldown > 0 && styles.sendCodeButtonDisabled,
      ]}
    >
      <Text
        style={[
          styles.sendCodeText,
          cooldown > 0 && styles.sendCodeTextDisabled,
        ]}
      >
        {cooldown > 0 ? `Resend (${cooldown}s)` : codeSent ? 'Resend' : 'Send Code'}
      </Text>
    </Pressable>
  );

  return (
    <AuthBaseLayout
      footerText="Want to go back to login?"
      footerLinkText="Login Now"
      onFooterLinkPress={navigateToLogin}
    >
      {/* ── Custom Heading with Sub-heading ──────── */}
      <View style={styles.headingBlock}>
        <Text style={styles.heading}>FORGOT YOUR PASSWORD?</Text>
        <Text style={styles.subHeading}>RECOVER YOUR ACCOUNT NOW</Text>
      </View>

      {/* ── Phone Number with Send Code button ──── */}
      <AuthTextInput
        label="Phone Number (+63)"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        placeholder="+639XX XXX XXXX"
        keyboardType="phone-pad"
        rightElement={sendCodeButton}
        errorMessage={errors.phone}
      />

      {/* ── OTP ───────────────────────────────────── */}
      <AuthTextInput
        label="OTP"
        value={otp}
        onChangeText={setOtp}
        placeholder="Enter 6-digit OTP code"
        keyboardType="number-pad"
        maxLength={6}
        showToggle
        errorMessage={errors.otp}
      />

      {/* ── Next Button ───────────────────────────── */}
      <AuthButton
        title="NEXT"
        onPress={handleNext}
        loading={loading}
        style={styles.actionButton}
      />
    </AuthBaseLayout>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  headingBlock: {
    marginBottom: Space.lg,
  },
  heading: {
    fontFamily: 'Bungee',
    fontSize: FontSize.pageHeader,
    color: TextColors.primary,
    marginBottom: Space.xs,
  },
  subHeading: {
    fontFamily: 'Bungee',
    fontSize: FontSize.sectionHeader,
    color: TextColors.secondary,
    fontWeight: FontWeight.bold,
  },
  sendCodeButton: {
    backgroundColor: SurfaceColors.active,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderRadius: Radius.sm,
    marginRight: Space.xs,
  },
  sendCodeButtonDisabled: {
    opacity: 0.5,
  },
  sendCodeText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.bold,
    color: TextColors.primary,
  },
  sendCodeTextDisabled: {
    color: TextColors.secondary,
  },
  actionButton: {
    marginTop: Space.lg,
  },
});
