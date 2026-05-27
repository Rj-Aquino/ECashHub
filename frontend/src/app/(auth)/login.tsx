import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import AuthBaseLayout from "@/components/layout/AuthBaseLayout";
import AuthTextInput from "@/components/ui/AuthTextInput";
import AuthButton from "@/components/ui/AuthButton";
import useLogin from "./hooks/useLogin";

import {
  AccentColors,
  TextColors,
  FontSize,
  FontWeight,
  Space,
  Primary,
  TailwindColors,
} from "@/constants/tokens";
import Brand from "./components/brand";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Lock, Phone } from "lucide-react-native";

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
    toggleShowPassword,
    loading,
    errors,
    handleLogin,
    navigateToRegister,
    navigateToForgotPassword,
  } = useLogin();

  return (
    <AuthBaseLayout
      // heading="LOG INTO YOUR ACCOUNT"
      footerText="Don't have an account?"
      footerLinkText="Register Now"
      onFooterLinkPress={navigateToRegister}>
      <Card style={{ padding: 24, marginTop: 16 }}>
        <CardHeader>
          <CardTitle>Login into your account</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Phon Number */}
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
            errorMessage={errors.phone}
          />

          {/* Password */}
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

          {/* Forgot Password */}
          <Text style={styles.link} onPress={navigateToForgotPassword}>
            Forgot Password?
          </Text>

          {/* Login Button */}
          <AuthButton
            title="Login"
            onPress={handleLogin}
            loading={loading}
            style={styles.actionButton}
          />
        </CardContent>
      </Card>

      {/* ── Phone Number ──────────────────────────── */}
      {/* <AuthTextInput
        label="Phone Number (+63)"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        placeholder="+639XX XXX XXXX"
        keyboardType="phone-pad"
        errorMessage={errors.phone}
      /> */}

      {/* ── Password ──────────────────────────────── */}
      {/* <View>
        <AuthTextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          showToggle
          errorMessage={errors.password}
        /> */}

      {/* Forgot Password link */}
      {/* <Pressable
          onPress={navigateToForgotPassword}
          style={styles.forgotPasswordRow}
          hitSlop={8}>
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </Pressable>
      </View> */}

      {/* ── API / Credentials Error ───────────────── */}
      {errors.api ? (
        <View style={styles.apiErrorBanner}>
          <Text style={styles.apiErrorText}>{errors.api}</Text>
        </View>
      ) : null}

      {/* ── Login Button ──────────────────────────── */}
      {/* <AuthButton
        title="LOGIN"
        onPress={handleLogin}
        loading={loading}
        style={styles.actionButton}
      /> */}
    </AuthBaseLayout>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  link: {
    fontSize: FontSize.sm,
    color: Primary.default,
    alignSelf: "flex-end",
  },
  forgotPasswordRow: {
    alignSelf: "flex-end",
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
    textAlign: 'center',
  },
});
