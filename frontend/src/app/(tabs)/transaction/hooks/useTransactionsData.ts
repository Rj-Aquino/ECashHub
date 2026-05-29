import { useState, useEffect, useCallback } from 'react';
import { mockApi, DetailedTransaction } from '@/services/api';

export type { TransactionType, DetailedTransaction } from '@/services/api';

export default function useTransactionsData(refreshKey?: number) {
  const [data, setData] = useState<DetailedTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
    let isMounted = true;
    setLoading(true);

    mockApi.getTransactions()
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch transactions:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return fetchData();
  }, [fetchData, refreshKey]);

  return { data, loading, refetch: fetchData };
}