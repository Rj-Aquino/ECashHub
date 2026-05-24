import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

import {
  TextColors,
  AccentColors,
  BorderColors,
  Space,
  Radius,
  FontSize,
  FontWeight,
} from '@/constants/tokens';

// ============================================================
// FilterPills
// ============================================================

export type FilterOption = 'ALL' | 'CASH IN' | 'CASH OUT';

interface FilterPillsProps {
  options: FilterOption[];
  selected: FilterOption;
  onSelect: (option: FilterOption) => void;
}

export default function FilterPills({ options, selected, onSelect }: FilterPillsProps) {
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
    gap: Space.md,
    marginBottom: Space.lg,
  },
  pill: {
    paddingHorizontal: Space.xl,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: 'rgba(45, 142, 255, 0.2)', // AccentColors.opacity20 fallback
    borderColor: AccentColors.default,
  },
  pillInactive: {
    backgroundColor: 'transparent',
    borderColor: BorderColors.default,
  },
  text: {
    fontFamily: 'Bungee',
    fontSize: FontSize.subtext,
  },
  textActive: {
    color: TextColors.primary,
  },
  textInactive: {
    color: TextColors.secondary,
  },
});
