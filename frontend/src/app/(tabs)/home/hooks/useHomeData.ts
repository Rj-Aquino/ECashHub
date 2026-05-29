import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { mockApi, HomeData } from '@/services/api';

export type { Transaction, HomeData } from '@/services/api';

export default function useHomeData() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHomeData = useCallback(() => {
    mockApi.getHomeSummary()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch home data:', err);
        setLoading(false);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
    }, [fetchHomeData])
  );

  return { data, loading, refetch: fetchHomeData };
}

