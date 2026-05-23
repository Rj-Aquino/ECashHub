import { useState, useEffect } from 'react';
import { mockApi, DetailedTransaction } from '@/services/api';

export type { TransactionType, DetailedTransaction } from '@/services/api';

export default function useTransactionsData() {
  const [data, setData] = useState<DetailedTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  return { data, loading };
}

