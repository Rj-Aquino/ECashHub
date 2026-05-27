import React from "react";
import { View, Text, StyleSheet } from "react-native";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  FontSize,
  Space,
  FontWeight,
  TailwindColors,
} from "@/constants/tokens";
import type { FeeBreakdown } from "../hooks/useReportData";
import {
  Section,
  SectionContent,
  SectionHeader,
  SectionTitle,
} from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { CreditCard, HandCoins } from "lucide-react-native";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/utils/formatCurrency";

// ============================================================
// FeeBreakdownList
// ============================================================

interface FeeBreakdownListProps {
  data: FeeBreakdown[];
  onPressItem?: (item: FeeBreakdown) => void;
}

export default function FeeBreakdownList({
  data,
  onPressItem,
}: FeeBreakdownListProps) {
  const hexToRgba = (hex: string, opacity: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  return (
    <Section style={{ marginBottom: Space.xl }}>
      <SectionHeader>
        <SectionTitle>Fee Breakdown</SectionTitle>
      </SectionHeader>
      <SectionContent>
        {data.map((item) => (
          <Card
            key={item.id}
            pressable
            style={{ flexDirection: "row" }}
            onPress={onPressItem ? () => onPressItem(item) : undefined}>
            {/* Icon */}
            <View
              style={[
                styles.icon,
                { backgroundColor: hexToRgba(item.color, 0.2) },
              ]}>
              <HandCoins color={hexToRgba(item.color, 1)} />
            </View>

            {/* Info */}
            <View style={styles.info}>
              <Text style={[styles.text, styles.feeRange]}>{item.range}</Text>

              <View style={styles.typeAndDate}>
                <Badge
                  title={`${item.count} ${item.count > 1 ? "Transactions" : "Transaction"}`}
                  style={{ flexDirection: "row-reverse" }}>
                  <CreditCard size={12} color={TailwindColors.blue.DEFAULT} />
                </Badge>
                <Text style={styles.today}>Today</Text>
              </View>
            </View>

            {/* Amount */}
            <View style={styles.amountContainer}>
              <Text style={[styles.text, styles.fee]}>
                {formatCurrency(item.feeCollected)}
              </Text>
              <Text style={styles.percentage}>{item.percentage}%</Text>
            </View>
          </Card>
        ))}
      </SectionContent>
    </Section>
    /*
    <View style={styles.container}>
      {data.map((item) => (
        <View key={item.id} style={styles.cardWrapper}>
          <GlassCard
            variant="compact"
            onPress={onPressItem ? () => onPressItem(item) : undefined}>
            <View style={styles.row}>
              
              <View style={styles.leftCol}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <View>
                  <Text style={styles.rangeText}>{item.range}</Text>
                  <Text style={styles.subText}>
                    {item.count} transactions today
                  </Text>
                </View>
              </View>

              
              <View style={styles.rightCol}>
                <Text style={styles.feeText}>₱ {item.feeCollected}</Text>
                <Text style={styles.percentText}>{item.percentage}%</Text>
              </View>
            </View>
          </GlassCard>
        </View>
      ))}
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
  },
  info: {
    gap: 4,
    position: "relative",
    alignSelf: "flex-start",
    marginRight: "auto",
  },
  text: {
    color: TextColors.primary.DEFAULT,
  },
  feeRange: {
    fontWeight: FontWeight.semibold,
  },
  typeAndDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  today: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
  },
  amountContainer: {
    alignItems: "flex-end",
  },
  fee: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  percentage: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  /*
  container: {
    gap: Space.sm,
    marginBottom: Space.xl,
  },
  cardWrapper: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftCol: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Space.md,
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
  rightCol: {
    alignItems: "flex-end",
  },
  feeText: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
    marginBottom: 2,
  },
  percentText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
  },
  */
});
