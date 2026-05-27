import React from "react";
import { View, Text, StyleSheet } from "react-native";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  SemanticColors,
  FontSize,
  FontWeight,
  Space,
} from "@/constants/tokens";

// ============================================================
// WeekSummaryRow
// ============================================================

interface WeekSummaryRowProps {
  fees: number;
  transactions: number;
  avgPerDay: number;
}

export default function WeekSummaryRow({
  fees,
  transactions,
  avgPerDay,
}: WeekSummaryRowProps) {
  const formatCurrency = (val: number) =>
    val.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatNumber = (val: number) => val.toLocaleString("en-US");

  return (
    <View style={styles.container}>
      {/* Fees Card */}
      <View style={styles.cardWrapper}>
        <GlassCard variant="compact">
          <Text style={[styles.value, { color: SemanticColors.success }]}>
            ₱ {formatCurrency(fees)}
          </Text>
          <Text style={styles.label}>FEES</Text>
        </GlassCard>
      </View>

      {/* Transactions Card */}
      <View style={styles.cardWrapper}>
        <GlassCard variant="compact">
          <Text style={styles.value}>{formatNumber(transactions)}</Text>
          <Text style={styles.label}>TRANSACTIONS</Text>
        </GlassCard>
      </View>

      {/* Avg/Day Card */}
      <View style={styles.cardWrapper}>
        <GlassCard variant="compact">
          <Text style={[styles.value, { color: SemanticColors.success }]}>
            ₱ {formatCurrency(avgPerDay)}
          </Text>
          <Text style={styles.label}>AVG/DAY</Text>
        </GlassCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: Space.sm,
    marginBottom: Space.lg,
  },
  cardWrapper: {
    flex: 1,
  },
  value: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.xs,
  },
  label: {
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
    textTransform: "uppercase",
  },
});
