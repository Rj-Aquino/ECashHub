import React from "react";
import { View, Text, StyleSheet } from "react-native";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  SemanticColors,
  AccentColors,
  FontSize,
  Space,
  Radius,
  FontWeight,
  TailwindColors,
} from "@/constants/tokens";
import type { DetailedTransaction } from "../hooks/useTransactionsData";
import { Card } from "@/components/ui/Card";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react-native";
import { Badge } from "@/components/ui/Badge";

// ============================================================
// TransactionList
// ============================================================

interface TransactionListProps {
  transactions: DetailedTransaction[];
  onSelect: (transaction: DetailedTransaction) => void;
}

export default function TransactionList({
  transactions,
  onSelect,
}: TransactionListProps) {
  const formatCurrency = (val: number) => {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = absVal.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${isNegative ? "- " : ""}₱ ${formatted}`;
  };

  const sortedTransactions = React.useMemo(() => {
    return [...transactions].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // newest first
    });
  }, [transactions]);

  return (
    <View style={styles.container}>
      {sortedTransactions.map((tx) => {
        const isNegative = tx.amount < 0;
        const typeColor = isNegative
          ? {
            default: TailwindColors.red.DEFAULT,
            opacity20: TailwindColors.red[20],
          }
          : {
            default: TailwindColors.green.DEFAULT,
            opacity20: TailwindColors.green[20],
          };

        return (
          <View key={tx.id} style={styles.cardWrapper}>
            <Card
              pressable
              style={{ flexDirection: "row" }}
              onPress={() => onSelect(tx)}>
              {/* Icon */}
              <View
                style={[styles.icon, { backgroundColor: typeColor.opacity20 }]}>
                {tx.type === "Cash In" ? (
                  <ArrowDownLeft color={typeColor.default} />
                ) : (
                  <ArrowUpRight color={typeColor.default} />
                )}
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text style={styles.name}>{tx.name}</Text>

                <View style={styles.typeAndDate}>
                  <Badge
                    title={tx.type}
                    variant={tx.type === "Cash In" ? "success" : "danger"}
                  />
                  <Text style={styles.dateTime}>
                    {new Date(tx.createdAt).toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </Text>
                </View>
              </View>

              {/* Amount */}
              <View style={styles.amountContainer}>
                <Text style={[styles.amount, { color: typeColor.default }]}>
                  {formatCurrency(tx.amount)}
                </Text>
                <Text style={styles.fee}>Fee: ₱{tx.fee}</Text>
              </View>
            </Card>
            {/* <GlassCard variant="compact" onPress={() => onSelect(tx)}>
              <View style={styles.row}>
                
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

                
                <View style={styles.rightCol}>
                  <Text style={[styles.amount, { color: amountColor }]}>
                    {formatCurrency(tx.amount)}
                  </Text>
                  <Text style={styles.feeText}>FEE: ₱{tx.fee}</Text>
                </View>
              </View>
            </GlassCard> */}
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
    width: "100%",
  },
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
  name: {
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.semibold,
  },
  typeAndDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateTime: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
  },
  amountContainer: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  fee: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  /*
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  leftCol: {
    flex: 1,
  },
  rightCol: {
    alignItems: "flex-end",
  },
  name: {
    fontSize: FontSize.body,
    fontWeight: "bold",
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.xs,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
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
    fontFamily: "Bungee",
    color: TextColors.inverse,
  },
  amount: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    marginBottom: Space.xs,
  },
  feeText: {
    fontSize: FontSize.label,
    color: TextColors.secondary,
    textTransform: "uppercase",
  },
  */
});
