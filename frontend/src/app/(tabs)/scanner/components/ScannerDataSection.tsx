import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { DetailedTransaction } from "@/app/(tabs)/transaction/hooks/useTransactionsData";
import { MatchStatus } from "../hooks/useOcrProcessor";
import {
  Scan,
  Database,
  UserRound,
  ArrowLeftRight,
  Check,
  X,
  FileX,
} from "lucide-react-native";
import {
  BgColors,
  TextColors,
  BorderColors,
  FontSize,
  Space,
  Radius,
  FontWeight,
} from "@/constants/tokens";

interface ScannerDataSectionProps {
  extractedRef: string | null;
  extractedAmount: number | null;
  matchedTransaction: DetailedTransaction | null;
  status: MatchStatus;
  errorMessage?: string | null;
}

export default function ScannerDataSection({
  extractedRef,
  extractedAmount,
  matchedTransaction,
  status,
  errorMessage,
}: ScannerDataSectionProps) {
  const isMatch = status === "MATCH";
  const isMismatch = status === "MISMATCH";
  const isInvalid = status === "INVALID";

  const cardBorderColor = isMatch
    ? "#10B981"
    : isMismatch
      ? "#EF4444"
      : isInvalid
        ? "#F59E0B"
        : BorderColors.default;

  const cardGlow = isMatch
    ? "rgba(16, 185, 129, 0.05)"
    : isMismatch
      ? "rgba(239, 68, 68, 0.05)"
      : isInvalid
        ? "rgba(245, 158, 11, 0.05)"
        : "rgba(255, 255, 255, 0.01)";

  return (
    <View
      style={[
        styles.container,
        { borderColor: cardBorderColor, backgroundColor: cardGlow },
      ]}>
      {/* Header section */}
      <View style={styles.header}>
        {isInvalid ? (
          <FileX size={18} color="#F59E0B" />
        ) : (
          <ArrowLeftRight
            size={18}
            color={
              isMatch ? "#10B981" : isMismatch ? "#EF4444" : TextColors.secondary
            }
          />
        )}
        <Text
          style={[
            styles.headerText,
            isMatch && styles.successText,
            isMismatch && styles.mismatchText,
            isInvalid && styles.invalidText,
          ]}>
          {isMatch
            ? "VERIFICATION SECURED"
            : isMismatch
              ? "VERIFICATION FAILURE"
              : isInvalid
                ? "UNREADABLE RECEIPT"
                : "REAL-TIME MATCH VERIFIER"}
        </Text>
      </View>

      {/* INVALID early-exit: show explanation instead of data cards */}
      {isInvalid ? (
        <View style={styles.invalidContainer}>
          <Text style={styles.invalidMessage}>
            {errorMessage || "No reference number or amount could be read from this image. Please ensure the receipt is clear, well-lit, and shows the reference number and amount."}
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.grid}>
            {/* OCR Extracted Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Scan size={14} color={TextColors.secondary} />
                <Text style={styles.cardTitle}>OCR EXTRACTED</Text>
              </View>

              <View style={styles.dataGroup}>
                <Text style={styles.label}>REF NO</Text>
                <Text
                  style={[
                    styles.value,
                    extractedRef ? styles.activeText : styles.scanningText,
                  ]}
                  numberOfLines={1}>
                  {extractedRef || "SCANNING..."}
                </Text>
              </View>

              <View style={styles.dataGroup}>
                <Text style={styles.label}>AMOUNT</Text>
                <Text
                  style={[
                    styles.value,
                    extractedAmount !== null
                      ? styles.activeText
                      : styles.scanningText,
                  ]}>
                  {extractedAmount !== null
                    ? `₱${extractedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                    : "SCANNING..."}
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Database SMS Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Database size={14} color={TextColors.secondary} />
                <Text style={styles.cardTitle}>SMS RECORD DATA</Text>
              </View>

              <View style={styles.dataGroup}>
                <Text style={styles.label}>RECORD REF</Text>
                <Text
                  style={[
                    styles.value,
                    matchedTransaction ? styles.activeText : styles.waitingText,
                  ]}
                  numberOfLines={1}>
                  {matchedTransaction?.refNo || "WAITING..."}
                </Text>
              </View>

              <View style={styles.dataGroup}>
                <Text style={styles.label}>RECORD AMT</Text>
                <Text
                  style={[
                    styles.value,
                    matchedTransaction ? styles.activeText : styles.waitingText,
                  ]}>
                  {matchedTransaction
                    ? `₱${Math.abs(matchedTransaction.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                    : "WAITING..."}
                </Text>
              </View>
            </View>
          </View>

          {/* Customer Verification Footer Banner */}
          {matchedTransaction && (
            <View
              style={[
                styles.footerBanner,
                { borderColor: isMatch ? "#10B981" : "#EF4444" },
              ]}>
              <View style={styles.footerRow}>
                <UserRound size={16} color={TextColors.secondary} />
                <Text style={styles.footerLabel}>CUSTOMER:</Text>
                <Text style={styles.footerValue}>{matchedTransaction.name}</Text>
              </View>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: isMatch ? "#10B981" : "#EF4444" },
                ]}>
                {isMatch ? (
                  <Check size={14} color="#FFFFFF" />
                ) : (
                  <X size={14} color="#FFFFFF" />
                )}
                <Text style={styles.badgeText}>
                  {isMatch ? "PASSED" : "FAILED"}
                </Text>
              </View>
            </View>
          )}

          {/* Detailed mismatch error message */}
          {isMismatch && errorMessage && (
            <View style={styles.mismatchErrorContainer}>
              <Text style={styles.mismatchErrorMessage}>{errorMessage}</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    padding: Space.md,
    marginTop: Space.xs,
    marginHorizontal: Space.md,
    backgroundColor: BgColors.secondary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.xs,
    marginBottom: Space.md,
    borderBottomWidth: 1,
    borderBottomColor: BorderColors.default,
    paddingBottom: Space.xs,
  },
  headerText: {
    fontFamily: "Bungee",
    fontSize: FontSize.label - 1,
    color: TextColors.secondary,
    letterSpacing: 0.5,
  },
  successText: {
    color: "#10B981",
  },
  mismatchText: {
    color: "#EF4444",
  },
  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  card: {
    flex: 1,
    gap: Space.sm,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Space.xs - 2,
  },
  cardTitle: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: TextColors.secondary,
    letterSpacing: 0.8,
  },
  divider: {
    width: 1,
    height: "90%",
    backgroundColor: BorderColors.default,
    marginHorizontal: Space.sm,
  },
  dataGroup: {
    gap: 2,
  },
  label: {
    fontSize: 9,
    fontWeight: FontWeight.semibold,
    color: TextColors.secondary,
    letterSpacing: 0.5,
  },
  value: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
  },
  activeText: {
    color: TextColors.primary.DEFAULT,
  },
  scanningText: {
    color: "#3B82F6",
    fontStyle: "italic",
    fontSize: FontSize.subtext,
  },
  waitingText: {
    color: TextColors.secondary,
    fontStyle: "italic",
    fontSize: FontSize.subtext,
  },
  footerBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Space.md,
    paddingTop: Space.sm,
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: BorderColors.default,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.xs,
  },
  footerLabel: {
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    color: TextColors.secondary,
  },
  footerValue: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    color: TextColors.primary.DEFAULT,
    fontFamily: "Bungee",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: Space.sm,
    paddingVertical: Space.xs - 2,
    borderRadius: Radius.sm,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  invalidText: {
    color: "#F59E0B",
  },
  invalidContainer: {
    paddingVertical: Space.md,
    alignItems: "center",
    gap: Space.sm,
  },
  invalidMessage: {
    fontSize: FontSize.subtext,
    color: "#F59E0B",
    textAlign: "center",
    lineHeight: 18,
    opacity: 0.9,
  },
  mismatchErrorContainer: {
    marginTop: Space.md,
    padding: Space.sm,
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  mismatchErrorMessage: {
    fontSize: FontSize.subtext,
    color: "#EF4444",
    lineHeight: 18,
    textAlign: "center",
  },
});