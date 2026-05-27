import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import TimeframeToggle from "./components/TimeframeToggle";
import ProfitSummaryCard from "./components/ProfitSummaryCard";
import FeeBreakdownList from "./components/FeeBreakdownList";
import PaginationControls from "./components/PaginationControls";
import ExportButton from "./components/ExportButton";
import useReportData, { Timeframe } from "./hooks/useReportData";

import {
  TextColors,
  AccentColors,
  BgColors,
  FontSize,
  Space,
} from "@/constants/tokens";

// ============================================================
// ReportsScreen
// ============================================================

const ITEMS_PER_PAGE = 5;

export default function ReportsScreen() {
  const [timeframe, setTimeframe] = useState<Timeframe>("DAILY");
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const { summary, breakdownData, loading } = useReportData(timeframe);

  // Reset to page 1 when timeframe changes
  useEffect(() => {
    setCurrentPage(1);
  }, [timeframe]);

  // Pagination logic
  const totalPages = Math.ceil(breakdownData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return breakdownData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [breakdownData, currentPage]);

  if (loading || !summary) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
      </View>
    );
  }

  return (
    <AppBaseLayout
      title="Reports"
      description="Analyze your business performance"
      // headerRight="Digital Wallet Services Fees"
      scrollable
      contentStyle={styles.contentStyle}>
      <TimeframeToggle
        options={["DAILY", "WEEKLY", "MONTHLY"]}
        selected={timeframe}
        onSelect={setTimeframe}
      />

      <ProfitSummaryCard summary={summary} timeframe={timeframe} />

      {/* <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>FEE BREAKDOWN</Text>
      </View> */}

      <FeeBreakdownList
        data={paginatedData}
        onPressItem={(item) => {
          router.push({
            pathname: "/(tabs)/transaction",
            params: {
              minAmount: item.minAmount,
              maxAmount: item.maxAmount ?? "",
            },
          });
        }}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
      />

      <View style={styles.footer}>
        <ExportButton onPress={() => alert("Exporting PDF...")} />
      </View>
    </AppBaseLayout>
  );
}

const styles = StyleSheet.create({
  contentStyle: {
    paddingTop: Space.sm,
    paddingBottom: Space["4xl"],
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: BgColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionHeader: {
    marginBottom: Space.sm,
  },
  sectionLabel: {
    fontFamily: "Bungee",
    fontSize: FontSize.sectionHeader,
    color: TextColors.primary.DEFAULT,
  },
  footer: {
    marginTop: Space.lg,
    alignItems: "center",
  },
});
