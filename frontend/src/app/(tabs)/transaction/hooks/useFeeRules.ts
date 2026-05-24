import { useState, useCallback, useMemo, useEffect } from 'react';
import { mockApi, FeeRule } from '@/services/api';

export type { FeeRule } from '@/services/api';

// ============================================================
// useFeeRules
// ============================================================

export default function useFeeRules() {
  const [rules, setRules] = useState<FeeRule[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch rules from Central API
  const refreshRules = useCallback(() => {
    mockApi.getFeeRules()
      .then((res) => {
        setRules(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch fee rules:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    refreshRules();
  }, [refreshRules]);

  // Derived sorted rules for display
  const sortedRules = useMemo(() => {
    return [...rules].sort((a, b) => a.minAmount - b.minAmount);
  }, [rules]);

  /**
   * Check if a proposed rule overlaps with existing rules.
   * Treats null maxAmount as Infinity.
   */
  const checkOverlap = useCallback(
    (newMin: number, newMax: number | null, excludeId?: string) => {
      const max1 = newMax === null ? Infinity : newMax;

      for (const rule of rules) {
        if (rule.id === excludeId) continue;
        const max2 = rule.maxAmount === null ? Infinity : rule.maxAmount;

        // Overlap condition: (min1 <= max2) && (max1 >= min2)
        if (newMin <= max2 && max1 >= rule.minAmount) {
          return true; // Overlap found
        }
      }
      return false; // No overlap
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

      // Save to mock database and refresh local list
      mockApi.addFeeRule({ minAmount, maxAmount, fee }).then(() => {
        refreshRules();
      });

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

      // Edit in mock database and refresh local list
      mockApi.editFeeRule(id, { minAmount, maxAmount, fee }).then(() => {
        refreshRules();
      });

      return { success: true };
    },
    [checkOverlap, refreshRules]
  );

  const deleteRule = useCallback((id: string) => {
    mockApi.deleteFeeRule(id).then(() => {
      refreshRules();
    });
  }, [refreshRules]);

  return {
    rules: sortedRules,
    loading,
    addRule,
    editRule,
    deleteRule,
  };
}
