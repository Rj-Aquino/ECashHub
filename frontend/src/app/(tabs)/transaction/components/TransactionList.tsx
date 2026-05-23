import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import GlassCard from '@/components/ui/GlassCard';
import {
  TextColors,
  SemanticColors,
  AccentColors,
  FontSize,
  Space,
  Radius,
} from '@/constants/tokens';
import type { DetailedTransaction } from '../hooks/useTransactionsData';

// ============================================================
// TransactionList
// ============================================================

interface TransactionListProps {
  transactions: DetailedTransaction[];
  onSelect: (transaction: DetailedTransaction) => void;
}

export default function TransactionList({ transactions, onSelect }: TransactionListProps) {
  const formatCurrency = (val: number) => {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = absVal.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${isNegative ? '- ' : ''}₱ ${formatted}`;
  };

  return (
    <View style={styles.container}>
      {transactions.map((tx) => {
        const isNegative = tx.amount < 0;
        const amountColor = isNegative ? SemanticColors.danger : SemanticColors.success;

        return (
          <View key={tx.id} style={styles.cardWrapper}>
            <GlassCard variant="compact" onPress={() => onSelect(tx)}>
              <View style={styles.row}>
                {/* Left Column */}
                <View style={styles.leftCol}>
                  <Text style={styles.name}>{tx.name}</Text>
                  <View style={styles.detailsRow}>
                    <Text style={styles.detailsText}>
                      {tx.type} · {tx.time}
                    </Text>
                    {tx.hasSms && (
                      <View style={styles.smsBadge}>
                        <Text style={styles.smsText}>SMS</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Right Column */}
                <View style={styles.rightCol}>
                  <Text style={[styles.amount, { color: amountColor }]}>
                    {formatCurrency(tx.amount)}
                  </Text>
                  <Text style={styles.feeText}>
                    FEE: ₱{tx.fee}
                  </Text>
                </View>
              </View>
            </GlassCard>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.md,
    marginBottom: Space.xl,
  },
  cardWrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftCol: {
    flex: 1,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  name: {
    fontSize: FontSize.body,
    fontWeight: 'bold',
    color: TextColors.primary,
    marginBottom: Space.xs,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
  },
  smsBadge: {
    marginLeft: Space.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: AccentColors.default,
  },
  smsText: {
    fontSize: FontSize.subtext,
    fontFamily: 'Bungee',
    color: TextColors.inverse,
  },
  amount: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
    marginBottom: Space.xs,
  },
  feeText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
    textTransform: 'uppercase',
  },
});
