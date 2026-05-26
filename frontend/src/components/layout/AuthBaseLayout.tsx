import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  type ViewStyle,
  type StyleProp,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BgColors,
  TextColors,
  AccentColors,
  FontSize,
  FontWeight,
  Space,
  Primary,
} from "@/constants/tokens";

import Brand from "@/app/(auth)/components/brand";

// ============================================================
// AuthBaseLayout
// ============================================================

export interface AuthBaseLayoutProps {
  children: React.ReactNode;

  heading?: string;

  footerText?: string;

  footerLinkText?: string;

  onFooterLinkPress?: () => void;

  style?: StyleProp<ViewStyle>;

  contentStyle?: StyleProp<ViewStyle>;
}

export default function AuthBaseLayout({
  children,
  heading,
  footerText,
  footerLinkText,
  onFooterLinkPress,
  style,
  contentStyle,
}: AuthBaseLayoutProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }, style]}>
      <StatusBar barStyle="light-content" backgroundColor={BgColors.primary} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* ── Branding ───────────────────────── */}
          <Brand />

          {/* ── Heading ────────────────────────── */}
          {heading && <Text style={styles.heading}>{heading}</Text>}

          {/* ── Form Content ───────────────────── */}
          <View style={[styles.formContent, contentStyle]}>{children}</View>
        </ScrollView>

        {/* ── Footer ─────────────────────────── */}
        {(footerText || footerLinkText) && (
          <View
            style={[
              styles.footer,
              {
                paddingBottom: Math.max(insets.bottom, Space.lg),
              },
            ]}>
            {footerText && <Text style={styles.footerText}>{footerText} </Text>}

            {footerLinkText && (
              <Pressable onPress={onFooterLinkPress}>
                <Text style={styles.footerLink}>{footerLinkText}</Text>
              </Pressable>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BgColors.primary,
  },

  keyboardView: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: Space.lg,
    paddingVertical: Space["2xl"],
  },

  // ── Heading ────────────────────────────────

  heading: {
    fontFamily: "Bungee",
    fontSize: FontSize.pageHeader,
    color: TextColors.primary.DEFAULT,
    marginTop: Space["3xl"],
    marginBottom: Space["2xl"],
    textAlign: "center",
  },

  // ── Form ───────────────────────────────────

  formContent: {
    gap: Space.lg,
  },

  // ── Footer ─────────────────────────────────

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Space["3xl"],
    flexWrap: "wrap",
  },

  footerText: {
    fontSize: FontSize.body,
    color: TextColors.secondary,
  },

  footerLink: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
    color: Primary.default,
    textDecorationLine: "underline",
  },
});
