import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
  type StyleProp,
} from "react-native";

import { Eye, EyeOff } from "lucide-react-native";

import {
  TextColors,
  SemanticColors,
  FontSize,
  FontWeight,
  Space,
  FieldColor,
  Primary,
  TailwindColors,
} from "@/constants/tokens";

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

export interface AuthTextInputProps extends Omit<TextInputProps, "style"> {
  icon?: React.ReactNode;

  /** Label displayed above the input */
  label?: string;

  /** Error message displayed below the input in red */
  errorMessage?: string;

  /** Show a password visibility toggle icon */
  showToggle?: boolean;

  /** Optional element rendered to the right of the input */
  rightElement?: React.ReactNode;

  /** Additional styles for the outer container */
  containerStyle?: StyleProp<ViewStyle>;
}

export default function AuthTextInput({
  icon,
  label,
  errorMessage,
  showToggle = false,
  rightElement,
  containerStyle,
  secureTextEntry,
  ...inputProps
}: AuthTextInputProps) {
  const [isSecure, setIsSecure] = useState(secureTextEntry ?? showToggle);

  const [isFocused, setIsFocused] = useState(false);

  const toggleSecure = () => setIsSecure((prev) => !prev);

  const labelColor = !errorMessage
    ? Primary.default
    : TailwindColors.red.DEFAULT;

  return (
    <View style={[styles.container, containerStyle]}>
      {/* ── Label ─────────────────────────────────── */}
      {label && (
        <View style={styles.labelRow}>
          {icon}

          <Text
            style={[
              styles.label,
              {
                color: labelColor,
              },
            ]}>
            {label}
          </Text>
        </View>
      )}

      {/* ── Input Row ─────────────────────────────── */}
      <View
        style={[
          styles.inputRow,
          {
            borderColor: errorMessage
              ? TailwindColors.red.DEFAULT
              : isFocused
                ? Primary.default
                : FieldColor.border,
          },
        ]}>
        <TextInput
          style={[
            styles.input,
            rightElement ? styles.inputWithRight : undefined,
            showToggle ? styles.inputWithToggle : undefined,
          ]}
          placeholderTextColor={TextColors.tertiary}
          selectionColor={Primary.default}
          cursorColor={Primary.default}
          secureTextEntry={showToggle ? isSecure : secureTextEntry}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...inputProps}
        />

        {/* ── Password Toggle ─────────────────────── */}
        {showToggle && (
          <Pressable
            onPress={toggleSecure}
            style={styles.toggleButton}
            hitSlop={8}
            accessibilityLabel={isSecure ? "Show password" : "Hide password"}>
            {isSecure ? (
              <Eye size={20} color={Primary.default} />
            ) : (
              <EyeOff size={20} color={Primary.default} />
            )}
          </Pressable>
        )}

        {/* ── Right Element ───────────────────────── */}
        {rightElement && (
          <View style={styles.rightElement}>{rightElement}</View>
        )}
      </View>

      {/* ── Error Message ────────────────────────── */}
      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: {
    gap: Space.sm,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.sm,
  },
  label: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FieldColor.background,
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 50,
  },

  input: {
    flex: 1,
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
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
    position: "absolute",
    right: Space.lg,
    justifyContent: "center",
    alignItems: "center",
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
