import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { mockApi, ReportSummary, FeeBreakdown, Timeframe } from '@/services/api';

export type { Timeframe, ReportSummary, FeeBreakdown } from '@/services/api';

export default function useReportData(timeframe: Timeframe, refreshKey: number = 0) {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [breakdownData, setBreakdownData] = useState<FeeBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      setLoading(true);

      mockApi.getReportData(timeframe)
        .then((res) => {
          if (isMounted) {
            setSummary(res.summary);
            setBreakdownData(res.breakdownData);
            setLoading(false);
          }
        })
        .catch((err) => {
          console.error('Failed to fetch report data:', err);
          if (isMounted) setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }, [timeframe, refreshKey])
  );

  return { summary, breakdownData, loading };
}