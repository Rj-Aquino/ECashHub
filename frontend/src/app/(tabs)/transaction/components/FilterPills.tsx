import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";

import {
  TextColors,
  AccentColors,
  BorderColors,
  Space,
  Radius,
  FontSize,
  FontWeight,
  Primary,
  CardColor,
} from "@/constants/tokens";

// ============================================================
// FilterPills
// ============================================================

export type FilterOption = "all" | "cash in" | "cash out";

interface FilterPillsProps {
  options: FilterOption[];
  selected: FilterOption;
  onSelect: (option: FilterOption) => void;
}

export default function FilterPills({
  options,
  selected,
  onSelect,
}: FilterPillsProps) {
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
            ]}>
            <Text
              style={[
                styles.text,
                isActive ? styles.textActive : styles.textInactive,
              ]}>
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
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Space.md,
    marginBottom: Space.lg,
  },
  pill: {
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pillActive: {
    backgroundColor: Primary.default,
  },
  pillInactive: {
    backgroundColor: CardColor.background,
    borderColor: CardColor.border,
  },
  text: {
    fontFamily: "Bungee",
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    textTransform: "capitalize",
  },
  textActive: {
    color: TextColors.primary.DEFAULT,
  },
  textInactive: {
    color: TextColors.secondary,
  },
});
