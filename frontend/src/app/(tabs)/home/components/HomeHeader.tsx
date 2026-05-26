import React from "react";
import { View, Text, StyleSheet } from "react-native";

import {
  TextColors,
  AccentColors,
  SurfaceColors,
  FontSize,
  FontWeight,
  Space,
  Primary,
} from "@/constants/tokens";

// ============================================================
// HomeHeader
// ============================================================

interface HomeHeaderProps {
  name: string;
}

export default function HomeHeader({ name }: HomeHeaderProps) {
  // Simple time-of-day greeting
  const hour = new Date().getHours();
  let greeting = "Good Evening";
  if (hour < 12) {
    greeting = "Good Morning";
  } else if (hour < 18) {
    greeting = "Good Afternoon";
  }

  // Get initials
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.greeting}>
          {greeting}, {name}!
        </Text>
        <Text style={styles.brand}>E-CashHub</Text>
      </View>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Space.lg,
    paddingTop: Space.xl,
  },
  textContainer: {
    flex: 1,
  },
  greeting: {
    fontFamily: "Bungee",
    fontSize: FontSize.pageHeader,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.xs,
  },
  brand: {
    fontFamily: "Bungee",
    fontSize: 14,
    fontWeight: FontWeight.semibold,
    color: AccentColors.default,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SurfaceColors.elevated,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Space.md,
  },
  avatarText: {
    fontFamily: "Bungee",
    fontSize: FontSize.cardMetric,
    color: TextColors.primary.DEFAULT,
  },
});
