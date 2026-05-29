import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ScrollView,
  DeviceEventEmitter,
} from "react-native";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import HomeHeader from "./components/HomeHeader";
import TodayProfitCard from "./components/TodayProfitCard";
import WeekSummaryRow from "./components/WeekSummaryRow";
import DailyProfitChart from "./components/DailyProfitChart";
import RecentTransactions from "./components/RecentTransactions";
import useHomeData from "./hooks/useHomeData";
import BaseModal from "@/components/ui/BaseModal";

import useSmsListener from "../transaction/hooks/useSmsListener";
import {
  TextColors,
  AccentColors,
  FontSize,
  FontWeight,
  Space,
  BgColors,
} from "@/constants/tokens";
import ThisWeek from "./components/ThisWeek";
import { SMS_SIMULATED_EVENT } from "@/app/(tabs)/profile/components/dummy";

// ============================================================
// Section Header Helper
// ============================================================

interface SectionHeaderProps {
  label: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

function SectionHeader({
  label,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionLabel}>{label}</Text>
      {actionLabel && onActionPress ? (
        <Pressable hitSlop={10} onPress={onActionPress}>
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ============================================================
// HomeScreen
// ============================================================

export default function HomeScreen() {
  const { data, loading, refetch } = useHomeData();
  const [isRecentModalVisible, setIsRecentModalVisible] = useState(false);

  // Start background SMS listener and reload dashboard on incoming records
  const { forceParseTestSms } = useSmsListener({
    onTransactionRecorded: refetch,
  });

  // Reload when a simulated SMS is fired from the Dummy component
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(SMS_SIMULATED_EVENT, refetch);
    return () => sub.remove();
  }, [refetch]);

  if (loading || !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
      </View>
    );
  }

  return (
    <AppBaseLayout scrollable contentStyle={styles.contentStyle}>
      <HomeHeader name={data.userName} />

      <TodayProfitCard
        profit={data.todayProfit}
        cashIn={data.cashIn}
        cashOut={data.cashOut}
        transactions={data.transactionCount}
      />

      <ThisWeek
        fees={data.weekStats.fees}
        transactions={data.weekStats.transactions}
        avgPerDay={data.weekStats.avgPerDay}
      />

      {/* <SectionHeader label="This Week" />
      <WeekSummaryRow
        fees={data.weekStats.fees}
        transactions={data.weekStats.transactions}
        avgPerDay={data.weekStats.avgPerDay}
      /> */}

      <DailyProfitChart data={data.dailyProfits} />

      {/* <SectionHeader
        label="RECENT"
        actionLabel="See All"
        onActionPress={() => setIsRecentModalVisible(true)}
      /> */}

      <RecentTransactions
        transactions={data.recentTransactions}
        onActionPress={() => setIsRecentModalVisible(true)}
      />

      <BaseModal
        visible={isRecentModalVisible}
        onClose={() => setIsRecentModalVisible(false)}
        title="RECENT TRANSACTIONS">
        <ScrollView
          style={styles.modalScroll}
          showsVerticalScrollIndicator={false}>
          <RecentTransactions
            transactions={data.recentTransactions}
            hideHeader
          />
        </ScrollView>
      </BaseModal>
    </AppBaseLayout>
  );
}

const styles = StyleSheet.create({
  contentStyle: {
    paddingTop: 0,
    paddingBottom: Space["4xl"],
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: BgColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Space.sm,
    marginTop: Space.xs,
  },
  sectionLabel: {
    fontFamily: "Bungee",
    fontSize: FontSize.sectionHeader,
    color: TextColors.primary.DEFAULT,
  },
  actionLabel: {
    fontSize: FontSize.label,
    fontWeight: FontWeight.bold,
    color: AccentColors.default,
  },
  modalScroll: {
    maxHeight: 300,
  },
});