import { useState, useCallback, useMemo } from 'react';
import { useFocusEffect } from 'expo-router';
import { mockApi, FeeRule, DetailedTransaction } from '@/services/api';

export type { FeeRule } from '@/services/api';

export default function useFeeRules() {
  const [rules, setRules] = useState<FeeRule[]>([]);
  const [transactions, setTransactions] = useState<DetailedTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshRules = useCallback(() => {
    Promise.all([mockApi.getFeeRules(), mockApi.getTransactions()])
      .then(([fetchedRules, fetchedTxns]) => {
        setRules(fetchedRules);
        setTransactions(fetchedTxns);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch fee rules:', err);
        setLoading(false);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshRules();
    }, [refreshRules])
  );

  const sortedRules = useMemo(() => {
    return [...rules].sort((a, b) => a.minAmount - b.minAmount);
  }, [rules]);

  // Count today's transactions per rule
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const transactionCountByRule = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const rule of rules) {
      const max = rule.maxAmount === null ? Infinity : rule.maxAmount;
      counts[rule.id] = transactions.filter((t) => {
        const amt = t.amount;
        const isToday = new Date(t.createdAt) >= todayStart;
        return isToday && amt >= rule.minAmount && amt <= max;
      }).length;
    }
    return counts;
  }, [rules, transactions]);

  const checkOverlap = useCallback(
    (newMin: number, newMax: number | null, excludeId?: string) => {
      const max1 = newMax === null ? Infinity : newMax;
      for (const rule of rules) {
        if (rule.id === excludeId) continue;
        const max2 = rule.maxAmount === null ? Infinity : rule.maxAmount;
        if (newMin <= max2 && max1 >= rule.minAmount) return true;
      }
      return false;
    },
    [rules]
  );

  const addRule = useCallback(
    (minAmount: number, maxAmount: number | null, fee: number) => {
      if (minAmount > (maxAmount ?? Infinity)) {
        return { error: 'Minimum amount cannot be greater than maximum amount.' };
      }
      if (checkOverlap(minAmount, maxAmount)) {
        return { error: 'This range overlaps with an existing rule.' };
      }
      mockApi.addFeeRule({ minAmount, maxAmount, fee }).then(() => refreshRules());
      return { success: true };
    },
    [checkOverlap, refreshRules]
  );

  const editRule = useCallback(
    (id: string, minAmount: number, maxAmount: number | null, fee: number) => {
      if (minAmount > (maxAmount ?? Infinity)) {
        return { error: 'Minimum amount cannot be greater than maximum amount.' };
      }
      if (checkOverlap(minAmount, maxAmount, id)) {
        return { error: 'This range overlaps with an existing rule.' };
      }
      mockApi.editFeeRule(id, { minAmount, maxAmount, fee }).then(() => refreshRules());
      return { success: true };
    },
    [checkOverlap, refreshRules]
  );

  const deleteRule = useCallback((id: string) => {
    mockApi.deleteFeeRule(id).then(() => refreshRules());
  }, [refreshRules]);

  return {
    rules: sortedRules,
    loading,
    transactionCountByRule,
    addRule,
    editRule,
    deleteRule,
  };
}