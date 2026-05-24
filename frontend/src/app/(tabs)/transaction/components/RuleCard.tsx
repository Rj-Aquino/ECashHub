import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Pencil, Trash2, PhilippinePeso } from 'lucide-react-native';

import GlassCard from '@/components/ui/GlassCard';
import {
  TextColors,
  SemanticColors,
  AccentColors,
  Space,
  Radius,
  FontSize,
} from '@/constants/tokens';
import type { FeeRule } from '../hooks/useFeeRules';

// ============================================================
// RuleCard
// ============================================================

interface RuleCardProps {
  rule: FeeRule;
  onEdit: () => void;
  onDelete: () => void;
}

export default function RuleCard({ rule, onEdit, onDelete }: RuleCardProps) {
  const formatRange = () => {
    const min = `₱ ${rule.minAmount}`;
    const max = rule.maxAmount ? `₱ ${rule.maxAmount}` : 'and above';
    return `${min} - ${max}`;
  };

  return (
    <View style={styles.cardWrapper}>
      <GlassCard variant="compact">
        <View style={styles.row}>
          {/* Left Icon */}
          <View style={styles.iconContainer}>
            <PhilippinePeso color={SemanticColors.success} size={28} />
          </View>

          {/* Middle Content */}
          <View style={styles.content}>
            <Text style={styles.rangeText}>{formatRange()}</Text>
            {/* Placeholder subtext */}
            <Text style={styles.subText}>12 transactions today</Text>
          </View>

          {/* Right Actions */}
          <View style={styles.actions}>
            <Text style={styles.feeText}>₱ {rule.fee}</Text>

            <Pressable onPress={onEdit} style={[styles.actionBtn, styles.editBtn]}>
              <Pencil color={SemanticColors.success} size={18} />
            </Pressable>

            <Pressable onPress={onDelete} style={[styles.actionBtn, styles.deleteBtn]}>
              <Trash2 color={SemanticColors.danger} size={18} />
            </Pressable>
          </View>
        </View>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: Space.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Space.md,
  },
  content: {
    flex: 1,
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
  feeText: {
    fontFamily: 'Bungee',
    fontSize: FontSize.body,
    color: SemanticColors.success,
    marginRight: Space.xs,
  },
  actionBtn: {
    padding: Space.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  editBtn: {
    borderColor: SemanticColors.success,
    backgroundColor: 'rgba(34, 197, 94, 0.1)', // success with opacity
  },
  deleteBtn: {
    borderColor: SemanticColors.danger,
    backgroundColor: 'rgba(239, 68, 68, 0.1)', // danger with opacity
  },
});
