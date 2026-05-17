import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BgColors,
  TextColors,
  AccentColors,
  FontSize,
  FontWeight,
  Space,
} from '@/constants/tokens';

// ============================================================
// AppBaseLayout — Base layout wrapper for all authenticated screens
// ============================================================
//
// Provides consistent structure:
//   • Dark background (BgColors.primary)
//   • Safe area inset at top (status bar)
//   • Optional page header (title + right label)
//   • Scrollable or static content area
//   • Horizontal padding
//
// USAGE:
//   <AppBaseLayout title="TRANSACTIONS" headerRight="All Today">
//     {/* your content */}
//   </AppBaseLayout>
//
//   <AppBaseLayout scrollable={false}>
//     {/* non-scrolling content */}
//   </AppBaseLayout>
// ============================================================

export interface AppBaseLayoutProps {
  /** Screen content */
  children: React.ReactNode;

  /** Page title displayed in the header (Bungee, uppercase) */
  title?: string;

  /** Optional label on the right side of the header (e.g. "See All", "All Today") */
  headerRight?: string;

  /** Callback when headerRight label is pressed */
  onHeaderRightPress?: () => void;

  /** Custom element rendered on the right side of the header (overrides headerRight text) */
  headerRightElement?: React.ReactNode;

  /** Whether the content area scrolls. Default: true */
  scrollable?: boolean;

  /** Additional styles for the outer container */
  style?: StyleProp<ViewStyle>;

  /** Additional styles for the content area (inside the scroll or static view) */
  contentStyle?: StyleProp<ViewStyle>;

  /** Horizontal padding for content. Default: Space.lg (16) */
  horizontalPadding?: number;
}

export default function AppBaseLayout({
  children,
  title,
  headerRight,
  onHeaderRightPress,
  headerRightElement,
  scrollable = true,
  style,
  contentStyle,
  horizontalPadding = Space.lg,
}: AppBaseLayoutProps) {
  const insets = useSafeAreaInsets();

  const hasHeader = !!title || !!headerRight || !!headerRightElement;

  return (
    <View style={[styles.container, { paddingTop: insets.top }, style]}>
      <StatusBar barStyle="light-content" backgroundColor={BgColors.primary} />

      {/* ── Header ──────────────────────────────────── */}
      {hasHeader && (
        <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
          {title ? (
            <Text style={styles.headerTitle}>{title}</Text>
          ) : (
            <View />
          )}

          {headerRightElement
            ? headerRightElement
            : headerRight
              ? (
                <Text
                  style={styles.headerRightText}
                  onPress={onHeaderRightPress}
                >
                  {headerRight}
                </Text>
              )
              : null
          }
        </View>
      )}

      {/* ── Content ─────────────────────────────────── */}
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.staticContent,
            { paddingHorizontal: horizontalPadding },
            contentStyle,
          ]}
        >
          {children}
        </View>
      )}
    </View>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BgColors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Space.md,
  },
  headerTitle: {
    fontFamily: 'Bungee',
    fontSize: FontSize.pageHeader,
    color: TextColors.primary,
    textTransform: 'uppercase',
  },
  headerRightText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.medium,
    color: TextColors.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Space['2xl'],
    flexGrow: 1,
  },
  staticContent: {
    flex: 1,
  },
});
