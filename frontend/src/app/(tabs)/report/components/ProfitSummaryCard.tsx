import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import GlassCard from '@/components/ui/GlassCard';
import {
  TextColors,
  SemanticColors,
  GlowColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
} from '@/constants/tokens';
import type { ReportSummary, Timeframe } from '../hooks/useReportData';

// ============================================================
// ProfitSummaryCard
// ============================================================

interface ProfitSummaryCardProps {
  summary: ReportSummary;
  timeframe: Timeframe;
}

export default function ProfitSummaryCard({ summary, timeframe }: ProfitSummaryCardProps) {
  const formatCurrency = (val: number) =>
    val.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatNumber = (val: number) => val.toLocaleString('en-US');

  return (
    <View style={styles.container}>
      <GlassCard variant="elevated" glow>
        <Text style={styles.label}>TOTAL PROFIT - {timeframe}</Text>
        
        <View style={styles.heroWrapper}>
          <Text style={styles.heroPeso}>₱</Text>
          <Text style={styles.heroValue}>{formatCurrency(summary.profit)}</Text>
        </View>

        <View style={styles.boxesRow}>
          {/* Transactions Box */}
          <View style={styles.box}>
            <Text style={styles.boxLabel}>TRANSACTIONS</Text>
            <Text style={styles.boxValue}>{formatNumber(summary.transactions)}</Text>
          </View>

          {/* Cash In Box */}
          <View style={styles.box}>
            <Text style={styles.boxLabel}>CASH IN</Text>
            <Text style={[styles.boxValue, { color: SemanticColors.success }]}>
              ₱ {formatCurrency(summary.cashIn)}
            </Text>
          </View>

          {/* Cash Out Box */}
          <View style={styles.box}>
            <Text style={styles.boxLabel}>CASH OUT</Text>
            <Text style={[styles.boxValue, { color: SemanticColors.danger }]}>
              ₱ {formatNumber(Math.abs(summary.cashOut))}
            </Text>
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
  label: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.bold,
    color: TextColors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Space.md,
  },
  heroWrapper: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Space.xl,
    gap: Space.sm,
  },
  heroPeso: {
    fontFamily: 'Bungee',
    fontSize: FontSize.hero, // Use big size for peso too
    color: TextColors.primary,
    fontWeight: FontWeight.bold,
  },
  heroValue: {
    fontFamily: 'Bungee',
    fontSize: FontSize.hero + 8, // Make it very large
    color: TextColors.primary,
    fontWeight: FontWeight.bold,
  },
  boxesRow: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  box: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)', // Dark inset background
    padding: Space.sm,
    borderRadius: Radius.sm,
  },
  boxLabel: {
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    color: TextColors.primary,
    marginBottom: Space.xs,
    textTransform: 'uppercase',
  },
  boxValue: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
    color: TextColors.primary,
  },
});
