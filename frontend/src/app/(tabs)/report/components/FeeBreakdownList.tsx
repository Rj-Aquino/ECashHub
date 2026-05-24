import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import GlassCard from '@/components/ui/GlassCard';
import {
  TextColors,
  FontSize,
  Space,
} from '@/constants/tokens';
import type { FeeBreakdown } from '../hooks/useReportData';

// ============================================================
// FeeBreakdownList
// ============================================================

interface FeeBreakdownListProps {
  data: FeeBreakdown[];
  onPressItem?: (item: FeeBreakdown) => void;
}

export default function FeeBreakdownList({ data, onPressItem }: FeeBreakdownListProps) {
  return (
    <View style={styles.container}>
      {data.map((item) => (
        <View key={item.id} style={styles.cardWrapper}>
          <GlassCard variant="compact" onPress={onPressItem ? () => onPressItem(item) : undefined}>
            <View style={styles.row}>
              
              {/* Left Side */}
              <View style={styles.leftCol}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <View>
                  <Text style={styles.rangeText}>{item.range}</Text>
                  <Text style={styles.subText}>{item.count} transactions today</Text>
                </View>
              </View>

              {/* Right Side */}
              <View style={styles.rightCol}>
                <Text style={styles.feeText}>₱ {item.feeCollected}</Text>
                <Text style={styles.percentText}>{item.percentage}%</Text>
              </View>

            </View>
          </GlassCard>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.sm,
    marginBottom: Space.xl,
  },
  cardWrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Space.md,
  },
  rangeText: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
    color: TextColors.primary,
    marginBottom: 2,
  },
  subText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  feeText: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
    color: TextColors.primary,
    marginBottom: 2,
  },
  percentText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
  },
});
