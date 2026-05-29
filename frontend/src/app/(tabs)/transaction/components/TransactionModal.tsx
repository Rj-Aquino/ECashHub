import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";

import BaseModal from "@/components/ui/BaseModal";
import {
  TextColors,
  SemanticColors,
  AccentColors,
  BorderColors,
  FontSize,
  Space,
} from "@/constants/tokens";
import type { DetailedTransaction } from "../hooks/useTransactionsData";

// ============================================================
// TransactionModal
// ============================================================

interface TransactionModalProps {
  visible: boolean;
  transaction: DetailedTransaction | null;
  onClose: () => void;
}

export default function TransactionModal({
  visible,
  transaction,
  onClose,
}: TransactionModalProps) {
  if (!transaction) return null;

  const formatCurrency = (val: number) => {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = absVal.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${isNegative ? "- " : ""}₱ ${formatted}`;
  };

  const isNegative = transaction.amount < 0;
  const amountColor = isNegative
    ? SemanticColors.danger
    : SemanticColors.success;

  return (
    <BaseModal visible={visible} onClose={onClose} title="TRANSACTION DETAILS">
      <View style={styles.modalContentInner}>
        <View style={styles.row}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{transaction.name}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Type</Text>
          <Text style={styles.value}>{transaction.type}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>
            {new Date(transaction.createdAt).toLocaleDateString("en-US", {
              month: "2-digit",
              day: "2-digit",
              year: "numeric",
            })}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Time</Text>
          <Text style={styles.value}>
            {new Date(transaction.createdAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Ref No.</Text>
          <Text style={styles.value}>{transaction.refNo}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.label}>Amount</Text>
          <Text style={[styles.amountValue, { color: amountColor }]}>
            {formatCurrency(transaction.amount)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Fee</Text>
          <Text style={styles.value}>₱ {transaction.fee.toFixed(2)}</Text>
        </View>

        <Pressable style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>CLOSE</Text>
        </Pressable>
      </View>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContentInner: {
    width: "100%",
  },
  divider: {
    height: 1,
    backgroundColor: BorderColors.default,
    marginVertical: Space.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Space.sm,
  },
  label: {
    fontSize: FontSize.body,
    color: TextColors.secondary,
  },
  value: {
    fontSize: FontSize.body,
    fontWeight: "bold",
    color: TextColors.primary.DEFAULT,
  },
  amountValue: {
    fontFamily: "Bungee",
    fontSize: FontSize.cardMetric,
  },
  closeButton: {
    marginTop: Space.xl,
    backgroundColor: "rgba(34, 211, 238, 0.2)",
    borderWidth: 1,
    borderColor: AccentColors.default,
    paddingVertical: Space.md,
    alignItems: "center",
    borderRadius: 8,
  },
  closeButtonText: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
  },
});
