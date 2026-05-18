import React from 'react';
import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
  type ViewStyle,
  type StyleProp,
} from 'react-native';

import {
  TextColors,
  AccentColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
} from '@/constants/tokens';

// ============================================================
// AuthButton — Action button for authentication screens
// ============================================================
//
// USAGE:
//   <AuthButton title="LOGIN" onPress={handleLogin} />
//   <AuthButton title="NEXT" onPress={handleNext} loading />
//   <AuthButton title="Cancel" onPress={handleCancel} variant="outline" />
// ============================================================

const BUTTON_BG = '#1E6FD9';
const BUTTON_BG_PRESSED = '#1A5FBB';
const BUTTON_BG_DISABLED = 'rgba(30, 111, 217, 0.5)';

export interface AuthButtonProps {
  /** Button label text */
  title: string;

  /** Press callback */
  onPress?: () => void;

  /** Show a loading spinner instead of the title */
  loading?: boolean;

  /** Disable the button */
  disabled?: boolean;

  /** Visual variant */
  variant?: 'primary' | 'outline';

  /** Additional styles for the button container */
  style?: StyleProp<ViewStyle>;
}

export default function AuthButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}: AuthButtonProps) {
  const isDisabled = disabled || loading;

  const isPrimary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.outline,
        pressed && !isDisabled && (isPrimary ? styles.primaryPressed : styles.outlinePressed),
        isDisabled && (isPrimary ? styles.primaryDisabled : styles.outlineDisabled),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isPrimary ? TextColors.primary : AccentColors.default}
        />
      ) : (
        <Text
          style={[
            styles.text,
            isPrimary ? styles.primaryText : styles.outlineText,
            isDisabled && styles.disabledText,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Space['2xl'],
  },

  // Primary variant
  primary: {
    backgroundColor: BUTTON_BG,
  },
  primaryPressed: {
    backgroundColor: BUTTON_BG_PRESSED,
  },
  primaryDisabled: {
    backgroundColor: BUTTON_BG_DISABLED,
  },

  // Outline variant
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: AccentColors.default,
  },
  outlinePressed: {
    backgroundColor: 'rgba(34, 211, 238, 0.08)',
  },
  outlineDisabled: {
    borderColor: 'rgba(34, 211, 238, 0.3)',
  },

  // Text
  text: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    letterSpacing: 1.5,
  },
  primaryText: {
    color: TextColors.primary,
  },
  outlineText: {
    color: AccentColors.default,
  },
  disabledText: {
    opacity: 0.6,
  },
});
