import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import {
  SurfaceColors,
  GlowColors,
  AccentColors,
  TextColors,
  SemanticColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
} from '@/constants/tokens';

// ============================================================
// AuthTextInput — Styled text input for authentication screens
// ============================================================
//
// Features:
//   • Cyan label + dark surface background + glow border
//   • Optional password toggle (eye/eye-off icon)
//   • Optional right element (e.g. "Send Code" button)
//   • Optional error message displayed below input
//
// USAGE:
//   <AuthTextInput
//     label="Phone Number (+63)"
//     value={phone}
//     onChangeText={setPhone}
//     keyboardType="phone-pad"
//   />
//
//   <AuthTextInput
//     label="Password"
//     value={password}
//     onChangeText={setPassword}
//     secureTextEntry
//     showToggle
//   />
// ============================================================

export interface AuthTextInputProps extends Omit<TextInputProps, 'style'> {
  /** Label displayed above the input */
  label?: string;

  /** Error message displayed below the input in red */
  errorMessage?: string;

  /** Show a password visibility toggle icon */
  showToggle?: boolean;

  /** Optional element rendered to the right of the input (e.g. "Send Code" button) */
  rightElement?: React.ReactNode;

  /** Additional styles for the outer container */
  containerStyle?: StyleProp<ViewStyle>;
}

export default function AuthTextInput({
  label,
  errorMessage,
  showToggle = false,
  rightElement,
  containerStyle,
  secureTextEntry,
  ...inputProps
}: AuthTextInputProps) {
  const [isSecure, setIsSecure] = useState(secureTextEntry ?? showToggle);

  const toggleSecure = () => setIsSecure((prev) => !prev);

  return (
    <View style={[styles.container, containerStyle]}>
      {/* ── Label ─────────────────────────────────── */}
      {label && <Text style={styles.label}>{label}</Text>}

      {/* ── Input Row ─────────────────────────────── */}
      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            rightElement ? styles.inputWithRight : undefined,
            showToggle ? styles.inputWithToggle : undefined,
          ]}
          placeholderTextColor={TextColors.tertiary}
          selectionColor={AccentColors.default}
          cursorColor={AccentColors.default}
          secureTextEntry={showToggle ? isSecure : secureTextEntry}
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
        />

        {/* ── Password Toggle ──────────────────────── */}
        {showToggle && (
          <Pressable
            onPress={toggleSecure}
            style={styles.toggleButton}
            hitSlop={8}
            accessibilityLabel={isSecure ? 'Show password' : 'Hide password'}
          >
            {isSecure ? (
              <Eye size={20} color={AccentColors.default} />
            ) : (
              <EyeOff size={20} color={AccentColors.default} />
            )}
          </Pressable>
        )}

        {/* ── Right Element (e.g. Send Code) ───────── */}
        {rightElement && (
          <View style={styles.rightElement}>{rightElement}</View>
        )}
      </View>

      {/* ── Error Message ──────────────────────────── */}
      {errorMessage && (
        <Text style={styles.errorText}>{errorMessage}</Text>
      )}
    </View>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    gap: Space.sm,
  },
  label: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
    color: AccentColors.default,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SurfaceColors.default,
    borderWidth: 1,
    borderColor: GlowColors.opacity20,
    borderRadius: Radius.md,
    minHeight: 50,
  },
  input: {
    flex: 1,
    fontSize: FontSize.body,
    color: TextColors.primary,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    height: 50,
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  inputWithRight: {
    flex: 1,
  },
  toggleButton: {
    position: 'absolute',
    right: Space.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightElement: {
    marginRight: Space.sm,
  },
  errorText: {
    fontSize: FontSize.label,
    color: SemanticColors.danger,
    marginTop: -Space.xs,
  },
});
