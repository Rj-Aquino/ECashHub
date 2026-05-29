import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import AuthBaseLayout from "@/components/layout/AuthBaseLayout";
import AuthTextInput from "@/components/ui/AuthTextInput";
import AuthButton from "@/components/ui/AuthButton";
import useSetup from "./hooks/useSetup";

import { Primary, Space, FontSize, FontWeight, TailwindColors } from "@/constants/tokens";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Lock, User } from "lucide-react-native";

// ============================================================
// Setup Screen — SETUP YOUR ACCOUNT
// ============================================================

export default function SetupScreen() {
  const {
    fullName,
    setFullName,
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
      footerText="Already have an account?"
      footerLinkText="Login Now"
      onFooterLinkPress={navigateToLogin}>
      <Card style={{ padding: 24, marginTop: 16 }}>
        <CardHeader>
          <CardTitle>Setup your account</CardTitle>
        </CardHeader>
        <CardContent>
          {/* ── Full Name ──────────────────────────────── */}
          <AuthTextInput
            icon={
              <User
                size={16}
                color={
                  !errors.fullName
                    ? Primary.default
                    : TailwindColors.red.DEFAULT
                }
              />
            }
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            autoCapitalize="words"
            errorMessage={errors.fullName}
          />

          {/* ── Password ──────────────────────────────── */}
          <AuthTextInput
            icon={
              <Lock
                size={16}
                color={
                  !errors.password
                    ? Primary.default
                    : TailwindColors.red.DEFAULT
                }
              />
            }
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            showToggle
            errorMessage={errors.password}
          />

          {/* ── Confirm Password ──────────────────────── */}
          <AuthTextInput
            icon={
              <Lock
                size={16}
                color={
                  !errors.confirmPassword
                    ? Primary.default
                    : TailwindColors.red.DEFAULT
                }
              />
            }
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
            title="Create Account"
            onPress={handleCreateAccount}
            loading={loading}
            style={styles.actionButton}
          />
        </CardContent>
      </Card>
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
    marginTop: Space.md,
  },
  apiErrorText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.medium,
    color: '#EF4444',
    textAlign: 'center' as const,
  },
});
