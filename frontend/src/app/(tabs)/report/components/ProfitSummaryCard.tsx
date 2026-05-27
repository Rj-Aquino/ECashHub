import React from "react";
import { View, Text, StyleSheet } from "react-native";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  SemanticColors,
  GlowColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
  TailwindColors,
  Primary,
} from "@/constants/tokens";
import type { ReportSummary, Timeframe } from "../hooks/useReportData";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  TrendingUp,
} from "lucide-react-native";
import { formatCurrency } from "@/utils/formatCurrency";

// ============================================================
// ProfitSummaryCard
// ============================================================

interface ProfitSummaryCardProps {
  summary: ReportSummary;
  timeframe: Timeframe;
}

export default function ProfitSummaryCard({
  summary,
  timeframe,
}: ProfitSummaryCardProps) {
  const formatNumber = (val: number) => val.toLocaleString("en-US");

  return (
    <View style={styles.container}>
      <GlassCard variant="elevated" glow style={styles.glassCard}>
        <View style={styles.cardTitleCon}>
          <TrendingUp size={24} color={TextColors.primary.DEFAULT} />
          <View style={{ flexDirection: "row" }}>
            <Text style={styles.cardTitle}>Total Profit - </Text>
            <Text style={[styles.cardTitle, { textTransform: "capitalize" }]}>
              {timeframe}
            </Text>
          </View>
          {/* <Text style={styles.cardTitle}>
            Total Profit -{" "}
            <Text style={{ textTransform: "capitalize" }}>{timeframe}</Text>
          </Text> */}
        </View>

        <Text style={styles.heroValue}>{formatCurrency(summary.profit)}</Text>

        <View style={styles.statsRow}>
          {/* Cash In */}
          <View style={styles.statBox}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <ArrowDownLeft size={24} color={TailwindColors.green.DEFAULT} />
            </View>

            <Text style={styles.statLabel}>Cash In</Text>
            <Text style={[styles.statValue]}>
              {formatCurrency(summary.cashIn)}
            </Text>
          </View>

          {/* Cash Out */}
          <View style={styles.statBox}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <ArrowUpRight size={24} color={TailwindColors.red.SECONDARY} />
            </View>

            <Text style={styles.statLabel}>Cash Out</Text>
            <Text style={[styles.statValue]}>
              {formatCurrency(Math.abs(summary.cashOut))}
            </Text>
          </View>

          {/* Transaction */}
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
            <Text style={styles.statValue}>
              {formatNumber(summary.transactions)}
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* <GlassCard variant="elevated" glow>
        <Text style={styles.label}>TOTAL PROFIT - {timeframe}</Text>

        <View style={styles.heroWrapper}>
          <Text style={styles.heroPeso}>₱</Text>
          <Text style={styles.heroValue}>{formatCurrency(summary.profit)}</Text>
        </View>

        <View style={styles.boxesRow}>
          
          <View style={styles.box}>
            <Text style={styles.boxLabel}>TRANSACTIONS</Text>
            <Text style={styles.boxValue}>
              {formatNumber(summary.transactions)}
            </Text>
          </View>

          
          <View style={styles.box}>
            <Text style={styles.boxLabel}>CASH IN</Text>
            <Text style={[styles.boxValue, { color: SemanticColors.success }]}>
              ₱ {formatCurrency(summary.cashIn)}
            </Text>
          </View>

          
          <View style={styles.box}>
            <Text style={styles.boxLabel}>CASH OUT</Text>
            <Text style={[styles.boxValue, { color: SemanticColors.danger }]}>
              ₱ {formatNumber(Math.abs(summary.cashOut))}
            </Text>
          </View>
        </View>
      </GlassCard> */}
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
  /*
  label: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.bold,
    color: TextColors.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Space.md,
  },
  heroWrapper: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: Space.xl,
    gap: Space.sm,
  },
  heroPeso: {
    fontFamily: "Bungee",
    fontSize: FontSize.hero, // Use big size for peso too
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.bold,
  },
  heroValue: {
    fontFamily: "Bungee",
    fontSize: FontSize.hero + 8, // Make it very large
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.bold,
  },
  boxesRow: {
    flexDirection: "row",
    gap: Space.sm,
  },
  box: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.25)", // Dark inset background
    padding: Space.sm,
    borderRadius: Radius.sm,
  },
  boxLabel: {
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.xs,
    textTransform: "uppercase",
  },
  boxValue: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
  },
  */
});
