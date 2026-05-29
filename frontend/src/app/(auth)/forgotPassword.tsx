import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import AuthBaseLayout from "@/components/layout/AuthBaseLayout";
import AuthTextInput from "@/components/ui/AuthTextInput";
import AuthButton from "@/components/ui/AuthButton";
import useForgotPassword from "./hooks/useForgotPassword";

import {
  AccentColors,
  TextColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
  SurfaceColors,
  Primary,
  TailwindColors,
} from "@/constants/tokens";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ChevronRight, Phone, SendHorizonal } from "lucide-react-native";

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
      ]}>
      <Text
        style={[
          styles.sendCodeText,
          cooldown > 0 && styles.sendCodeTextDisabled,
        ]}>
        {cooldown > 0
          ? `Resend (${cooldown}s)`
          : codeSent
            ? "Resend"
            : "Send Code"}
      </Text>
    </Pressable>
  );

  return (
    <AuthBaseLayout
      footerText="Want to go back to login?"
      footerLinkText="Login Now"
      onFooterLinkPress={navigateToLogin}>
      <Card style={{ padding: 24, marginTop: 16 }}>
        <CardHeader orientation="vertical" style={{ gap: 0 }}>
          <CardTitle>Forgot your password?</CardTitle>
          <Text
            style={{
              fontWeight: FontWeight.medium,
              color: TextColors.primary[50],
            }}>
            Recover your account now
          </Text>
        </CardHeader>
        <CardContent>
          {/* ── Phone Number with Send Code button ──── */}
          <AuthTextInput
            icon={
              <Phone
                size={16}
                color={
                  !errors.phone ? Primary.default : TailwindColors.red.DEFAULT
                }
              />
            }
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

          {/* ── API / Credentials Error ───────────────── */}
          {errors.api ? (
            <View style={styles.apiErrorBanner}>
              <Text style={styles.apiErrorText}>{errors.api}</Text>
            </View>
          ) : null}

          {/* ── Next Button ───────────────────────────── */}
          <AuthButton
            icon={<ChevronRight size={16} color={TextColors.primary.DEFAULT} />}
            title="Next"
            onPress={handleNext}
            loading={loading}
            style={styles.actionButton}
            rowDirection="row-reverse"
          />
        </CardContent>
      </Card>
    </AuthBaseLayout>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  headingBlock: {
    marginBottom: Space.lg,
  },
  heading: {
    fontFamily: "Bungee",
    fontSize: FontSize.pageHeader,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.xs,
  },
  subHeading: {
    fontFamily: "Bungee",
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
    color: TextColors.primary.DEFAULT,
  },
  sendCodeTextDisabled: {
    color: TextColors.secondary,
  },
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
    marginTop: Space.md,
  },
  apiErrorText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.medium,
    color: '#EF4444',
    textAlign: 'center',
  },
});
