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
  variant?: 'primary' | 'outline' | 'danger';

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
  const isDanger = variant === 'danger';

  const getContainerStyle = () => {
    if (isPrimary) {
      if (isDisabled) return styles.primaryDisabled;
      return styles.primary;
    }
    if (isDanger) {
      if (isDisabled) return styles.dangerDisabled;
      return styles.danger;
    }
    if (isDisabled) return styles.outlineDisabled;
    return styles.outline;
  };

  const getPressedStyle = () => {
    if (isPrimary) return styles.primaryPressed;
    if (isDanger) return styles.dangerPressed;
    return styles.outlinePressed;
  };

  const getTextStyle = () => {
    if (isPrimary) return styles.primaryText;
    if (isDanger) return styles.dangerText;
    return styles.outlineText;
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.base,
        getContainerStyle(),
        pressed && !isDisabled && getPressedStyle(),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isPrimary || isDanger ? TextColors.primary : AccentColors.default}
        />
      ) : (
        <Text
          style={[
            styles.text,
            getTextStyle(),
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

  // Danger variant
  danger: {
    backgroundColor: '#EF4444',
  },
  dangerPressed: {
    backgroundColor: '#DC2626',
  },
  dangerDisabled: {
    backgroundColor: 'rgba(239, 68, 68, 0.5)',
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
  dangerText: {
    color: TextColors.primary,
  },
  disabledText: {
    opacity: 0.6,
  },
});
