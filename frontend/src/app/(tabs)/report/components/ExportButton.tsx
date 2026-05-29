import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';

import {
  TextColors,
  AccentColors,
  GlowColors,
  Space,
  Radius,
  FontSize,
  FontWeight,
} from '@/constants/tokens';

// ============================================================
// ExportButton
// ============================================================

interface ExportButtonProps {
  onPress: () => void;
  disabled?: boolean;
  title?: string;
}

export default function ExportButton({ onPress, disabled = false, title = "EXPORT FULL REPORT (.PDF)" }: ExportButtonProps) {
  return (
    <Pressable
      style={[styles.button, disabled ? styles.disabledButton : undefined]}
      onPress={onPress}
      disabled={disabled}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: AccentColors.default,
    paddingVertical: Space.md,
    paddingHorizontal: Space.xl,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    // Solid Glow effect
    shadowColor: GlowColors.source,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  disabledButton: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  text: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    color: TextColors.inverse,
  },
});
