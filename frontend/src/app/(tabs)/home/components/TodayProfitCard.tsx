import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import GlassCard from '@/components/ui/GlassCard';
import {
  TextColors,
  SemanticColors,
  BorderColors,
  FontSize,
  FontWeight,
  Space,
} from '@/constants/tokens';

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
    val.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatNumber = (val: number) => val.toLocaleString('en-US');

  return (
    <View style={styles.container}>
      <GlassCard variant="elevated" glow>
        <Text style={styles.label}>TODAY'S PROFIT</Text>
        <Text style={styles.heroValue}>
          <Text style={styles.peso}>₱</Text> {formatCurrency(profit)}
        </Text>

        <View style={styles.separator} />

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>CASH IN</Text>
            <Text style={[styles.statValue, { color: SemanticColors.success }]}>
              ₱ {formatCurrency(cashIn)}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>CASH OUT</Text>
            <Text style={[styles.statValue, { color: SemanticColors.danger }]}>
              ₱ {formatNumber(cashOut)}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>TRANSACTIONS</Text>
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
  label: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.medium,
    color: TextColors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Space.xs,
  },
  heroValue: {
    fontFamily: 'Bungee',
    fontSize: FontSize.hero,
    color: TextColors.primary,
  },
  peso: {
    fontFamily: 'Bungee',
    fontSize: FontSize.hero,
  },
  separator: {
    height: 1,
    backgroundColor: BorderColors.default,
    marginVertical: Space.lg,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
  },
  statLabel: {
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    color: TextColors.primary,
    marginBottom: Space.xs,
    textTransform: 'uppercase',
  },
  statValue: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
    color: TextColors.primary,
  },
});
