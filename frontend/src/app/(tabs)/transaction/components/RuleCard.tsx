import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import {
  Pencil,
  Trash2,
  PhilippinePeso,
  CreditCard,
  HandCoins,
  SquarePen,
} from "lucide-react-native";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  SemanticColors,
  AccentColors,
  Space,
  Radius,
  FontSize,
  FontWeight,
  TailwindColors,
  CardColor,
} from "@/constants/tokens";
import type { FeeRule } from "../hooks/useFeeRules";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonGroup, ButtonTitle } from "@/components/ui/Button";
import { formatCurrency } from "@/utils/formatCurrency";

// ============================================================
// RuleCard
// ============================================================

interface RuleCardProps {
  rule: FeeRule;
  transactionCount: number;
  onEdit: () => void;
  onDelete: () => void;
}

export default function RuleCard({ rule, transactionCount, onEdit, onDelete }: RuleCardProps) {
  const formatRange = () => {
    const min = `₱ ${rule.minAmount}`;
    const max = rule.maxAmount ? `₱ ${rule.maxAmount}` : "and above";
    return `${min} - ${max}`;
  };

  return (
    <Card key={rule.id} pressable>
      <View style={styles.infoWrap}>
        {/* Icon */}
        <View style={styles.icon}>
          <PhilippinePeso color={TailwindColors.green.DEFAULT} />
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.feeRange}>{formatRange()}</Text>

          <View style={styles.transactions}>
            <Badge
              title={`${transactionCount} Transaction${transactionCount !== 1 ? 's' : ''}`}
              style={{ flexDirection: "row-reverse" }}>
              <CreditCard size={12} color={TailwindColors.blue.DEFAULT} />
            </Badge>
            <Text style={styles.today}>Today</Text>
          </View>
        </View>

        {/* Amount */}
        <Text style={styles.fee}>{formatCurrency(rule.fee)}</Text>
      </View>

      <ButtonGroup style={styles.buttonGroup}>
        {/* Edit */}
        <Button fullWidth onPress={onEdit}>
          <SquarePen color={TextColors.primary.DEFAULT} size={18} />
          <ButtonTitle>Edit Fee</ButtonTitle>
        </Button>

        {/* Delete */}
        <Button
          variant="outline"
          fullWidth
          style={styles.deleteButton}
          onPress={onDelete}>
          <Trash2 color={TailwindColors.red.DEFAULT} size={18} />
          <ButtonTitle style={{ color: TailwindColors.red.DEFAULT }}>
            Delete Fee
          </ButtonTitle>
        </Button>
      </ButtonGroup>
    </Card>
    /*
    <View style={styles.cardWrapper}>
      <GlassCard variant="compact">
        <View style={styles.row}>
          
          <View style={styles.iconContainer}>
            <PhilippinePeso color={SemanticColors.success} size={28} />
          </View>

          
          <View style={styles.content}>
            <Text style={styles.rangeText}>{formatRange()}</Text>
            
            <Text style={styles.subText}>12 transactions today</Text>
          </View>

          
          <View style={styles.actions}>
            <Text style={styles.feeText}>₱ {rule.fee}</Text>

            <Pressable
              onPress={onEdit}
              style={[styles.actionBtn, styles.editBtn]}>
              <Pencil color={SemanticColors.success} size={18} />
            </Pressable>

            <Pressable
              onPress={onDelete}
              style={[styles.actionBtn, styles.deleteBtn]}>
              <Trash2 color={SemanticColors.danger} size={18} />
            </Pressable>
          </View>
        </View>
      </GlassCard>
    </View>
    */
  );
}

const styles = StyleSheet.create({
  icon: {
    height: 44,
    width: 44,
    justifyContent: "center",
    alignItems: "center",

    borderRadius: 12,
    backgroundColor: TailwindColors.green[20],
  },
  infoWrap: {
    flexDirection: "row",
    gap: 12,

    alignItems: "center",
  },
  info: {
    gap: 4,
    position: "relative",
    alignSelf: "flex-start",
    marginRight: "auto",
  },
  feeRange: {
    fontWeight: FontWeight.semibold,
    color: TextColors.primary.DEFAULT,
  },
  transactions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  today: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
  },
  fee: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: TailwindColors.green.DEFAULT,
  },
  actions: {
    flexDirection: "row",
    gap: 8,

    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: CardColor.border,
  },
  buttonGroup: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: CardColor.border,
  },
  deleteButton: {
    borderColor: TailwindColors.red.DEFAULT,
    backgroundColor: TailwindColors.red[20],
  },
  /*
  cardWrapper: {
    marginBottom: Space.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Space.md,
  },
  content: {
    flex: 1,
  },
  rangeText: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
    marginBottom: 2,
  },
  subText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.sm,
  },
  feeText: {
    fontFamily: "Bungee",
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
    backgroundColor: "rgba(34, 197, 94, 0.1)", // success with opacity
  },
  deleteBtn: {
    borderColor: SemanticColors.danger,
    backgroundColor: "rgba(239, 68, 68, 0.1)", // danger with opacity
  },
  */
});
