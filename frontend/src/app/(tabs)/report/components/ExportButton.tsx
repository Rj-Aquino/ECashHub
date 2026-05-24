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
}

export default function ExportButton({ onPress }: ExportButtonProps) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.text}>EXPORT FULL REPORT (.PDF)</Text>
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
  text: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    color: TextColors.inverse,
  },
});
