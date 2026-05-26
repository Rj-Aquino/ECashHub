import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";

import {
  TextColors,
  AccentColors,
  BorderColors,
  Space,
  Radius,
  FontSize,
  Primary,
  FontWeight,
  CardColor,
} from "@/constants/tokens";
import type { Timeframe } from "../hooks/useReportData";

// ============================================================
// TimeframeToggle
// ============================================================

interface TimeframeToggleProps {
  options: Timeframe[];
  selected: Timeframe;
  onSelect: (option: Timeframe) => void;
}

export function capitalizeWords(value: string): string {
  return value
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function TimeframeToggle({
  options,
  selected,
  onSelect,
}: TimeframeToggleProps) {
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
              {capitalizeWords(option)}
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
    gap: Space.sm,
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
