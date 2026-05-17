import React from 'react';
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
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BgColors,
  TextColors,
  AccentColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
} from '@/constants/tokens';

// ============================================================
// AuthBaseLayout — Base layout wrapper for authentication screens
// ============================================================
//
// Provides consistent structure for Login, Register, Setup, etc.:
//   • Dark background with safe area
//   • Branding header (E-CASH HUB title + tagline + logo circle)
//   • Page heading (e.g. "LOG INTO YOUR ACCOUNT")
//   • Scrollable, keyboard-avoiding form area
//   • Bottom footer link (e.g. "Don't have an account? Register Now")
//
// USAGE:
//   <AuthBaseLayout
//     heading="LOG INTO YOUR ACCOUNT"
//     footerText="Don't have an account?"
//     footerLinkText="Register Now"
//     onFooterLinkPress={() => router.push('/register')}
//   >
//     {/* form inputs, buttons */}
//   </AuthBaseLayout>
// ============================================================

export interface AuthBaseLayoutProps {
  /** Form content */
  children: React.ReactNode;

  /** Page heading displayed below the branding area (e.g. "LOG INTO YOUR ACCOUNT") */
  heading?: string;

  /** Static text before the link in the footer (e.g. "Don't have an account?") */
  footerText?: string;

  /** Tappable link text in the footer (e.g. "Register Now") */
  footerLinkText?: string;

  /** Callback when the footer link is pressed */
  onFooterLinkPress?: () => void;

  /** Additional styles for the outer container */
  style?: StyleProp<ViewStyle>;

  /** Additional styles for the form content area */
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
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Branding Header ──────────────────────── */}
          <View style={styles.brandingHeader}>
            <View style={styles.brandingTextBlock}>
              <Text style={styles.brandTitle}>E-CASH HUB</Text>
              <Text style={styles.brandTagline}>
                A Smart Profit Tracking System{'\n'}for Sari-Sari Store
              </Text>
            </View>

            <View style={styles.logoCircle}>
              <Image
                source={require('../../../assets/images/logo-glow.png')}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
          </View>

          {/* ── Page Heading ─────────────────────────── */}
          {heading && (
            <Text style={styles.heading}>{heading}</Text>
          )}

          {/* ── Form Content ─────────────────────────── */}
          <View style={[styles.formContent, contentStyle]}>
            {children}
          </View>
        </ScrollView>

        {/* ── Footer Link ────────────────────────────── */}
        {(footerText || footerLinkText) && (
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Space.lg) }]}>
            {footerText && (
              <Text style={styles.footerText}>{footerText}  </Text>
            )}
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

// ── Styles ───────────────────────────────────────────────────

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
    paddingHorizontal: Space.lg,
  },

  // ── Branding ───────────────────────────────────
  brandingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Space['2xl'],
    paddingBottom: Space.xl,
  },
  brandingTextBlock: {
    flex: 1,
    marginRight: Space.lg,
  },
  brandTitle: {
    fontFamily: 'Bungee',
    fontSize: FontSize.pageHeader,
    color: AccentColors.default,
    marginBottom: Space.sm,
  },
  brandTagline: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.regular,
    color: TextColors.secondary,
    lineHeight: 20,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: 40,
    height: 40,
  },

  // ── Heading ────────────────────────────────────
  heading: {
    fontFamily: 'Bungee',
    fontSize: FontSize.pageHeader,
    color: TextColors.primary,
    marginTop: Space['3xl'],
    marginBottom: Space['2xl'],
  },

  // ── Form ───────────────────────────────────────
  formContent: {
    flex: 1,
    gap: Space.lg,
  },

  // ── Footer ─────────────────────────────────────
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Space.lg,
    paddingHorizontal: Space.lg,
  },
  footerText: {
    fontSize: FontSize.body,
    color: TextColors.secondary,
  },
  footerLink: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
    color: AccentColors.default,
  },
});
