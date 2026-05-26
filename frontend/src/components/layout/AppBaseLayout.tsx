import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  Pressable,
  type ViewStyle,
  type StyleProp,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";

import {
  BgColors,
  TextColors,
  AccentColors,
  FontSize,
  FontWeight,
  Space,
} from "@/constants/tokens";

// ============================================================
// AppBaseLayout — Base layout wrapper for all authenticated screens
// ============================================================

export interface AppBaseLayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  headerRight?: string;
  onHeaderRightPress?: () => void;
  headerRightElement?: React.ReactNode;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  horizontalPadding?: number;
  onBack?: () => void;
}

export default function AppBaseLayout({
  children,
  title,
  description,
  headerRight,
  onHeaderRightPress,
  headerRightElement,
  scrollable = true,
  style,
  contentStyle,
  horizontalPadding = Space.lg,
  onBack,
}: AppBaseLayoutProps) {
  const insets = useSafeAreaInsets();

  const hasHeader =
    !!title || !!headerRight || !!headerRightElement || !!onBack;

  return (
    <View style={[styles.container, { paddingTop: insets.top }, style]}>
      <StatusBar barStyle="light-content" backgroundColor={BgColors.primary} />

      {/* ── Header ──────────────────────────────────── */}
      {hasHeader && (
        <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
          <View style={styles.headerLeft}>
            {onBack && (
              <Pressable onPress={onBack} hitSlop={10} style={styles.backBtn}>
                <ChevronLeft color={TextColors.primary.DEFAULT} size={24} />
              </Pressable>
            )}
            {title ? (
              <View style={{ gap: 4 }}>
                <Text style={styles.headerTitle}>{title}</Text>

                {description && (
                  <Text style={styles.headerDescription}>{description}</Text>
                )}
              </View>
            ) : null}
          </View>

          {headerRightElement ? (
            headerRightElement
          ) : headerRight ? (
            <Text style={styles.headerRightText} onPress={onHeaderRightPress}>
              {headerRight}
            </Text>
          ) : null}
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
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.staticContent,
            { paddingHorizontal: horizontalPadding },
            contentStyle,
          ]}>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Space.md,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    marginRight: Space.sm,
  },
  headerTitle: {
    fontFamily: "Bungee",
    fontSize: FontSize.pageHeader,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
    textTransform: "capitalize",
  },
  headerDescription: {
    fontSize: FontSize.sm,
    color: TextColors.primary[50],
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
    paddingBottom: Space["2xl"],
    flexGrow: 1,
  },
  staticContent: {
    flex: 1,
  },
});
