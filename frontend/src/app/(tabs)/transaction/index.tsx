import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  TextInput,
  ScrollView,
  DeviceEventEmitter,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Settings,
  X,
  SlidersHorizontal,
  CheckSquare,
  Square,
} from "lucide-react-native";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import FilterPills, { FilterOption } from "./components/FilterPills";
import TransactionList from "./components/TransactionList";
import TransactionModal from "./components/TransactionModal";
import BaseModal from "@/components/ui/BaseModal";
import useTransactionsData, {
  DetailedTransaction,
} from "./hooks/useTransactionsData";
import useFeeRules from "./hooks/useFeeRules";
import { SMS_SIMULATED_EVENT } from "@/app/(tabs)/profile/components/dummy";

import {
  TextColors,
  AccentColors,
  BgColors,
  FontSize,
  Space,
  Radius,
  BorderColors,
  SemanticColors,
} from "@/constants/tokens";

// ============================================================
// TransactionsScreen
// ============================================================

export default function TransactionsScreen() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { data, loading } = useTransactionsData(refreshKey);
  const { rules } = useFeeRules();

  const [filter, setFilter] = useState<FilterOption>("all");
  const [selectedTransaction, setSelectedTransaction] =
    useState<DetailedTransaction | null>(null);

  // Main filter states
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");
  const [appliedRuleIds, setAppliedRuleIds] = useState<string[]>([]);

  // Filter modal visibility
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  // Temporary filter states (within modal)
  const [tempStartDate, setTempStartDate] = useState("");
  const [tempEndDate, setTempEndDate] = useState("");
  const [tempRuleIds, setTempRuleIds] = useState<string[]>([]);

  const router = useRouter();
  const params = useLocalSearchParams<{
    minAmount?: string;
    maxAmount?: string;
  }>();
  const minAmountParam = params.minAmount ? parseFloat(params.minAmount) : null;
  const maxAmountParam = params.maxAmount ? parseFloat(params.maxAmount) : null;

  // Reload when a simulated SMS is fired from the Dummy component
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(SMS_SIMULATED_EVENT, () =>
      setRefreshKey((k) => k + 1)
    );
    return () => sub.remove();
  }, []);

  // Synchronize modal state with applied states on open
  useEffect(() => {
    if (isFilterModalVisible) {
      setTempStartDate(appliedStartDate);
      setTempEndDate(appliedEndDate);
      setTempRuleIds(appliedRuleIds);
    }
  }, [isFilterModalVisible]);

  // Helper: check date range
  const isWithinDateRange = (txDateStr: string) => {
    const txTime = new Date(txDateStr).getTime();
    if (isNaN(txTime)) return true;

    if (appliedStartDate) {
      const start = new Date(appliedStartDate).getTime();
      if (!isNaN(start) && txTime < start) return false;
    }
    if (appliedEndDate) {
      // End of day (plus 24h minus 1ms)
      const end = new Date(appliedEndDate).getTime() + 86400000 - 1;
      if (!isNaN(end) && txTime > end) return false;
    }
    return true;
  };

  // Helper: check fee rules
  const matchesFeeRules = (amount: number) => {
    if (appliedRuleIds.length === 0) return true;

    const absAmt = Math.abs(amount);
    return appliedRuleIds.some((ruleId) => {
      const rule = rules.find((r) => r.id === ruleId);
      if (!rule) return false;
      const max = rule.maxAmount === null ? Infinity : rule.maxAmount;
      return absAmt >= rule.minAmount && absAmt <= max;
    });
  };

  // Filter transactions based on selected pill AND range params AND date range AND fee rules
  const filteredTransactions = useMemo(() => {
    if (!data) return [];
    let result = data;

    if (filter !== "all") {
      result = result.filter((tx) => tx.type.toLowerCase() === filter);
    }

    if (minAmountParam !== null && !isNaN(minAmountParam)) {
      result = result.filter((tx) => Math.abs(tx.amount) >= minAmountParam);
    }

    if (maxAmountParam !== null && !isNaN(maxAmountParam)) {
      result = result.filter((tx) => Math.abs(tx.amount) <= maxAmountParam);
    }

    // Custom Filters
    result = result.filter((tx) =>
      isWithinDateRange(tx.createdAt)
    );
    result = result.filter((tx) => matchesFeeRules(tx.amount));

    return result;
  }, [
    data,
    filter,
    minAmountParam,
    maxAmountParam,
    appliedStartDate,
    appliedEndDate,
    appliedRuleIds,
  ]);

  const sortedFilteredTransactions = React.useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [filteredTransactions]);

  const clearAllFilters = () => {
    router.setParams({ minAmount: "", maxAmount: "" });
    setAppliedStartDate("");
    setAppliedEndDate("");
    setAppliedRuleIds([]);
  };

  // Preset Handlers
  const setPresetToday = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    setTempStartDate(todayStr);
    setTempEndDate(todayStr);
  };

  const setPresetYesterday = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];
    setTempStartDate(yesterdayStr);
    setTempEndDate(yesterdayStr);
  };

  const setPreset7Days = () => {
    const last7 = new Date();
    last7.setDate(last7.getDate() - 7);
    const last7Str = last7.toISOString().split("T")[0];
    const todayStr = new Date().toISOString().split("T")[0];
    setTempStartDate(last7Str);
    setTempEndDate(todayStr);
  };

  const clearDates = () => {
    setTempStartDate("");
    setTempEndDate("");
  };

  // Rule Checkbox Handler
  const toggleRule = (ruleId: string) => {
    setTempRuleIds((prev) =>
      prev.includes(ruleId)
        ? prev.filter((id) => id !== ruleId)
        : [...prev, ruleId],
    );
  };

  // Apply Modal Filters
  const applyModalFilters = () => {
    setAppliedStartDate(tempStartDate);
    setAppliedEndDate(tempEndDate);
    setAppliedRuleIds(tempRuleIds);
    setIsFilterModalVisible(false);
  };

  // Reset Modal Filters
  const resetModalFilters = () => {
    setTempStartDate("");
    setTempEndDate("");
    setTempRuleIds([]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
      </View>
    );
  }

  const HeaderRight = (
    <View style={styles.headerRightContainer}>
      <Text style={styles.headerRightText}>38 today</Text>
      <Pressable
        hitSlop={10}
        onPress={() => router.push("/(tabs)/transaction/fee-rules")}
        style={styles.settingsBtn}>
        <Settings color={TextColors.primary.DEFAULT} size={20} />
      </Pressable>
    </View>
  );

  const hasActiveFilters =
    minAmountParam !== null ||
    maxAmountParam !== null ||
    appliedStartDate !== "" ||
    appliedEndDate !== "" ||
    appliedRuleIds.length > 0;

  return (
    <AppBaseLayout
      title="Transactions"
      description="Track all your cash flow"
      headerRightElement={HeaderRight}
      scrollable
      contentStyle={styles.contentStyle}>
      <FilterPills
        options={["all", "cash in", "cash out"]}
        selected={filter}
        onSelect={setFilter}
      />

      <View style={styles.sectionHeader}>
        <View style={styles.sectionLabelRow}>
          <Text style={styles.sectionLabel}>Today</Text>
          <Pressable
            style={styles.filterBtn}
            onPress={() => setIsFilterModalVisible(true)}
            hitSlop={8}>
            <SlidersHorizontal color={AccentColors.default} size={15} />
            <Text style={styles.filterBtnText}>FILTER</Text>
          </Pressable>
        </View>

        {hasActiveFilters && (
          <Pressable style={styles.filterChip} onPress={clearAllFilters}>
            <Text style={styles.filterChipText}>
              {minAmountParam !== null || maxAmountParam !== null
                ? "Range"
                : ""}
              {appliedStartDate || appliedEndDate ? " • Date" : ""}
              {appliedRuleIds.length > 0
                ? ` • Rules (${appliedRuleIds.length})`
                : ""}
              {!(minAmountParam !== null || maxAmountParam !== null) &&
                !appliedStartDate &&
                !appliedEndDate &&
                appliedRuleIds.length === 0
                ? ""
                : " Active"}
            </Text>
            <X size={14} color={TextColors.inverse} />
          </Pressable>
        )}
      </View>

      <TransactionList
        transactions={sortedFilteredTransactions}
        onSelect={setSelectedTransaction}
      />
      <TransactionModal
        visible={!!selectedTransaction}
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />

      {/* Custom Filter Modal */}
      <BaseModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        title="FILTER TRANSACTIONS">
        <ScrollView
          style={styles.modalScroll}
          showsVerticalScrollIndicator={false}>
          {/* Date Picker Range Inputs */}
          <Text style={styles.modalSectionTitle}>DATE RANGE</Text>
          <View style={styles.dateInputsRow}>
            <View style={styles.dateInputWrapper}>
              <Text style={styles.dateInputLabel}>START DATE</Text>
              <TextInput
                style={styles.dateTextInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={TextColors.secondary}
                value={tempStartDate}
                onChangeText={setTempStartDate}
              />
            </View>
            <View style={styles.dateInputWrapper}>
              <Text style={styles.dateInputLabel}>END DATE</Text>
              <TextInput
                style={styles.dateTextInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={TextColors.secondary}
                value={tempEndDate}
                onChangeText={setTempEndDate}
              />
            </View>
          </View>

          {/* Quick Date Presets */}
          <View style={styles.presetsRow}>
            <Pressable style={styles.presetPill} onPress={setPresetToday}>
              <Text style={styles.presetPillText}>TODAY</Text>
            </Pressable>
            <Pressable style={styles.presetPill} onPress={setPresetYesterday}>
              <Text style={styles.presetPillText}>YESTERDAY</Text>
            </Pressable>
            <Pressable style={styles.presetPill} onPress={setPreset7Days}>
              <Text style={styles.presetPillText}>7 DAYS</Text>
            </Pressable>
            <Pressable
              style={[styles.presetPill, styles.presetPillClear]}
              onPress={clearDates}>
              <Text
                style={[
                  styles.presetPillText,
                  { color: SemanticColors.danger },
                ]}>
                CLEAR
              </Text>
            </Pressable>
          </View>

          <View style={styles.modalDivider} />

          {/* Fee Rules Checklist */}
          <Text style={styles.modalSectionTitle}>FEE RULES</Text>
          <View style={styles.checkboxesContainer}>
            {rules.map((rule) => {
              const isChecked = tempRuleIds.includes(rule.id);
              return (
                <Pressable
                  key={rule.id}
                  style={styles.checkboxRow}
                  onPress={() => toggleRule(rule.id)}>
                  <View style={styles.checkboxIndicator}>
                    {isChecked ? (
                      <CheckSquare color={AccentColors.default} size={20} />
                    ) : (
                      <Square color={TextColors.secondary} size={20} />
                    )}
                  </View>
                  <Text style={styles.checkboxText}>
                    ₱ {rule.minAmount} -{" "}
                    {rule.maxAmount ? `₱ ${rule.maxAmount}` : "Above"} (Fee: ₱{" "}
                    {rule.fee})
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Actions Row */}
          <View style={styles.modalActionsRow}>
            <Pressable
              style={[styles.actionBtn, styles.resetBtn]}
              onPress={resetModalFilters}>
              <Text style={styles.resetBtnText}>RESET</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, styles.applyBtn]}
              onPress={applyModalFilters}>
              <Text style={styles.applyBtnText}>APPLY</Text>
            </Pressable>
          </View>
        </ScrollView>
      </BaseModal>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Space.sm,
  },
  sectionLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.md,
  },
  sectionLabel: {
    fontFamily: "Bungee",
    fontSize: FontSize.sectionHeader,
    color: TextColors.primary.DEFAULT,
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.xs,
    paddingHorizontal: Space.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: AccentColors.default,
    borderRadius: Radius.sm,
  },
  filterBtnText: {
    fontSize: FontSize.subtext,
    fontFamily: "Bungee",
    color: AccentColors.default,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AccentColors.default,
    paddingHorizontal: Space.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    gap: Space.xs,
  },
  filterChipText: {
    fontSize: FontSize.subtext,
    fontFamily: "Bungee",
    color: TextColors.inverse,
  },
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerRightText: {
    fontSize: FontSize.label,
    fontWeight: "500",
    color: TextColors.secondary,
  },
  settingsBtn: {
    marginLeft: Space.md,
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalSectionTitle: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.md,
    marginTop: Space.xs,
  },
  dateInputsRow: {
    flexDirection: "row",
    gap: Space.md,
    marginBottom: Space.md,
  },
  dateInputWrapper: {
    flex: 1,
  },
  dateInputLabel: {
    fontSize: FontSize.subtext,
    fontWeight: "bold",
    color: TextColors.secondary,
    marginBottom: Space.xs,
  },
  dateTextInput: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: BorderColors.default,
    borderRadius: Radius.sm,
    height: 44,
    paddingHorizontal: Space.sm,
    color: TextColors.primary.DEFAULT,
    fontSize: FontSize.body,
  },
  presetsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Space.sm,
    marginBottom: Space.lg,
  },
  presetPill: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingHorizontal: Space.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  presetPillClear: {
    backgroundColor: "rgba(248, 80, 80, 0.1)",
  },
  presetPillText: {
    fontFamily: "Bungee",
    fontSize: FontSize.subtext - 1,
    color: TextColors.secondary,
  },
  modalDivider: {
    height: 1,
    backgroundColor: BorderColors.default,
    marginVertical: Space.lg,
  },
  checkboxesContainer: {
    gap: Space.md,
    marginBottom: Space.xl,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Space.sm,
  },
  checkboxIndicator: {
    padding: 2,
  },
  checkboxText: {
    fontSize: FontSize.body,
    color: TextColors.primary.DEFAULT,
  },
  modalActionsRow: {
    flexDirection: "row",
    gap: Space.md,
    marginTop: Space.sm,
  },
  actionBtn: {
    flex: 1,
    height: 48,
    borderRadius: Radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtn: {
    borderWidth: 1,
    borderColor: AccentColors.default,
  },
  resetBtnText: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: AccentColors.default,
  },
  applyBtn: {
    backgroundColor: AccentColors.default,
  },
  applyBtnText: {
    fontFamily: "Bungee",
    fontSize: FontSize.body,
    color: TextColors.inverse,
  },
});