import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { Star } from "lucide-react-native";

import {
  TextColors,
  Space,
  Radius,
  FontSize,
  FontWeight,
  Primary,
  TailwindColors,
} from "@/constants/tokens";

// ============================================================
// ProfileHeroCard
// ============================================================

interface ProfileHeroCardProps {
  name: string;
  plan: string;
}

export default function ProfileHeroCard({ name, plan }: ProfileHeroCardProps) {
  return (
    <View style={styles.cardContainer}>
      {/* Background SVG Gradient */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" style={styles.svg}>
          <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
              {/* Cyan to Deep Purple match from mockup */}
              <Stop offset="0" stopColor="#155DFC" stopOpacity="1" />
              <Stop offset="0.5" stopColor="#1447E6" stopOpacity="1" />
              <Stop offset="1" stopColor="#193CB8" stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#grad)" />
        </Svg>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.initial}>
            {name
              .split(" ")
              .slice(0, 2)
              .map((n) => n[0])
              .join("")}
          </Text>
        </View>

        <Text style={styles.nameText}>{name}</Text>

        <View style={styles.badge}>
          <Star color="#FBBF24" size={14} fill="#FBBF24" />
          <Text style={styles.badgeText}>{plan}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: "100%",
    borderRadius: Radius["2xl"],
    overflow: "hidden", // Keep the SVG inside the border radius
    marginBottom: Space["2xl"],
    // Drop shadow
    shadowColor: "#0891B2",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  svg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    paddingVertical: Space["3xl"],
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Primary.default,
    marginBottom: Space.lg,

    justifyContent: "center",
    alignItems: "center",
  },
  initial: {
    color: TextColors.primary.DEFAULT,
    fontSize: 36,
    fontWeight: FontWeight.bold,
  },
  nameText: {
    fontFamily: "Bungee",
    fontSize: FontSize.pageHeader,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.md,
    textAlign: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: Radius.full,
    gap: Space.xs,
  },
  badgeText: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.bold,
    color: "#22D3EE", // Cyan text matching the mockup
  },
});
