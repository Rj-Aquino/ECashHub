import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

import {
  TextColors,
  AccentColors,
  BorderColors,
  Space,
  Radius,
  FontSize,
} from '@/constants/tokens';
import type { Timeframe } from '../hooks/useReportData';

// ============================================================
// TimeframeToggle
// ============================================================

interface TimeframeToggleProps {
  options: Timeframe[];
  selected: Timeframe;
  onSelect: (option: Timeframe) => void;
}

export default function TimeframeToggle({ options, selected, onSelect }: TimeframeToggleProps) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={[
              styles.pill,
              isActive ? styles.pillActive : styles.pillInactive,
            ]}
          >
            <Text
              style={[
                styles.text,
                isActive ? styles.textActive : styles.textInactive,
              ]}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: Space.sm,
    marginBottom: Space.lg,
  },
  pill: {
    flex: 1, // Equal width
    paddingVertical: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: 'rgba(34, 211, 238, 0.2)', // AccentColors.opacity20 fallback
    borderColor: AccentColors.default,
  },
  pillInactive: {
    backgroundColor: 'transparent',
    borderColor: BorderColors.default,
  },
  text: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
  },
  textActive: {
    color: TextColors.primary,
  },
  textInactive: {
    color: TextColors.secondary,
  },
});
