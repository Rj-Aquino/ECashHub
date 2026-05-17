import React from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';

import {
  SurfaceColors,
  BorderColors,
  GlowColors,
  AccentColors,
  Radius,
  Space,
} from '@/constants/tokens';

// ============================================================
// GlassCard — Reusable glass-effect card component
// ============================================================
//
// Uses expo-glass-effect's native GlassView on supported platforms
// (iOS 26+), and falls back to a semi-transparent styled View
// on Android / older iOS / Web.
//
// USAGE:
//   import { GlassCard } from '@/components/ui/GlassCard';
//
//   <GlassCard>
//     <Text>Hello</Text>
//   </GlassCard>
//
//   <GlassCard variant="elevated" glow>
//     <Text>Glowing elevated card</Text>
//   </GlassCard>
//
//   <GlassCard variant="compact" onPress={() => router.push('/details')}>
//     <Text>Pressable mini card</Text>
//   </GlassCard>
// ============================================================

// ── Types ────────────────────────────────────────────────────

export type GlassCardVariant = 'default' | 'elevated' | 'compact' | 'flush';

export interface GlassCardProps {
  /** Card content */
  children: React.ReactNode;

  /**
   * Visual variant:
   * - `default`  — Standard card with padding (16px) and medium radius.
   * - `elevated` — Larger padding (20px), bigger radius, deeper surface.
   * - `compact`  — Small padding (12px), tight radius. For stat cards.
   * - `flush`    — No padding, no radius. For full-bleed content.
   */
  variant?: GlassCardVariant;

  /** Show a subtle cyan glow border (for hero / featured cards) */
  glow?: boolean;

  /** Additional styles merged onto the card container */
  style?: StyleProp<ViewStyle>;

  /** If provided, the card becomes a Pressable with this callback */
  onPress?: () => void;

  /** Accessible label for pressable cards */
  accessibilityLabel?: string;
}

// ── Helpers ──────────────────────────────────────────────────

const variantStyles: Record<GlassCardVariant, ViewStyle> = {
  default: {
    padding: Space.lg,
    borderRadius: Radius.lg,
  },
  elevated: {
    padding: Space.xl,
    borderRadius: Radius.xl,
  },
  compact: {
    padding: Space.md,
    borderRadius: Radius.md,
  },
  flush: {
    padding: 0,
    borderRadius: 0,
  },
};

const useNativeGlass = isGlassEffectAPIAvailable();

// ── Component ────────────────────────────────────────────────

export function GlassCard({
  children,
  variant = 'default',
  glow = false,
  style,
  onPress,
  accessibilityLabel,
}: GlassCardProps) {
  const vStyle = variantStyles[variant];

  // Compose the base card styles
  const cardStyles: ViewStyle[] = [
    styles.base,
    vStyle,
    glow && styles.glowBorder,
    variant === 'elevated' && styles.elevatedShadow,
  ].filter(Boolean) as ViewStyle[];

  // ── Native glass path (iOS 26+) ────────────────────────────
  if (useNativeGlass) {
    const content = (
      <GlassView
        style={[...cardStyles, style]}
        glassEffectStyle="regular"
        tintColor={SurfaceColors.default}
      >
        {children}
      </GlassView>
    );

    if (onPress) {
      return (
        <Pressable
          onPress={onPress}
          accessibilityLabel={accessibilityLabel}
          accessibilityRole="button"
          style={({ pressed }) => pressed && styles.pressed}
        >
          {content}
        </Pressable>
      );
    }

    return content;
  }

  // ── Fallback path (Android, older iOS, Web) ────────────────
  const content = (
    <View style={[styles.fallback, ...cardStyles, style]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        style={({ pressed }) => pressed && styles.pressed}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderColor: BorderColors.default,
    overflow: 'hidden',
  },
  fallback: {
    backgroundColor: SurfaceColors.default,
  },
  elevatedShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8, // Android
  },
  glowBorder: {
    borderColor: GlowColors.opacity10,
    borderWidth: 1,
    // iOS shadow glow
    shadowColor: AccentColors.default,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

export default GlassCard;