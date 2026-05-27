import React from "react";
import { View, Text, StyleSheet } from "react-native";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  SemanticColors,
  BorderColors,
  FontSize,
  FontWeight,
  Space,
  Primary,
  TailwindColors,
} from "@/constants/tokens";
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowUpLeft,
  ArrowUpRight,
  CreditCard,
  TrendingUp,
} from "lucide-react-native";

// ============================================================
// TodayProfitCard
// ============================================================

interface TodayProfitCardProps {
  profit: number;
  cashIn: number;
  cashOut: number;
  transactions: number;
}

export default function TodayProfitCard({
  profit,
  cashIn,
  cashOut,
  transactions,
}: TodayProfitCardProps) {
  // Format numbers (e.g. 12400 -> 12,400.00)
  const formatCurrency = (val: number) =>
    val.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatNumber = (val: number) => val.toLocaleString("en-US");

  return (
    <View style={styles.container}>
      <GlassCard variant="elevated" glow style={styles.glassCard}>
        <View style={styles.cardTitleCon}>
          <TrendingUp size={24} color={TextColors.primary.DEFAULT} />
          <Text style={styles.cardTitle}>Today's Profit</Text>
        </View>

        <Text style={styles.heroValue}>₱ {formatCurrency(profit)}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <ArrowDownLeft size={24} color={TailwindColors.green.DEFAULT} />
            </View>

            <Text style={styles.statLabel}>Cash In</Text>
            <Text style={[styles.statValue]}>₱ {formatCurrency(cashIn)}</Text>
          </View>
          <View style={styles.statBox}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <ArrowUpRight size={24} color={TailwindColors.red.SECONDARY} />
            </View>

            <Text style={styles.statLabel}>Cash Out</Text>
            <Text style={[styles.statValue]}>₱ {formatNumber(cashOut)}</Text>
          </View>
          <View style={styles.statBox}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <CreditCard
                width={20}
                color={Primary.default}
                style={{ right: 0, position: "absolute" }}
              />
            </View>

            <Text style={styles.statLabel}>Transaction</Text>
            <Text style={styles.statValue}>{formatNumber(transactions)}</Text>
          </View>
        </View>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Space.lg,
  },
  glassCard: {
    padding: 24,
    backgroundColor: Primary.primary500,
    borderRadius: 30,
    gap: 10,
  },
  cardTitleCon: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
  },
  cardTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: TextColors.primary.DEFAULT,
  },
  heroValue: {
    fontFamily: "Bungee",
    fontSize: FontSize.hero,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  statBox: {
    flex: 1,
    padding: 16,
    backgroundColor: Primary.default,
    borderRadius: 16,
    position: "relative",
  },
  iconContainer: {
    backgroundColor: Primary.primary500,
    width: 24,
    height: 24,
    position: "absolute",
    right: 0,
    borderBottomLeftRadius: 12,
  },
  before: {
    height: 16,
    width: 16,

    backgroundColor: Primary.default,
    position: "absolute",
    left: -12,
    top: -4,
    borderTopRightRadius: 100,

    borderColor: Primary.primary500,
    borderRightWidth: 4,
    borderTopWidth: 4,
  },
  after: {
    height: 16,
    width: 16,

    backgroundColor: Primary.default,
    position: "absolute",
    bottom: -12,
    right: -4,

    borderColor: Primary.primary500,
    borderTopRightRadius: 100,
    borderRightWidth: 4,
    borderTopWidth: 4,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: TextColors.primary[50],
    marginBottom: Space.xs,
  },
  statValue: {
    fontFamily: "Bungee",
    fontSize: FontSize.base,
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.bold,
  },
});
