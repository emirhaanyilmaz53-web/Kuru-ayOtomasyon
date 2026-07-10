'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getCategorySummary, getRecentTransactionsWithDetails } from '@/lib/supabase/queries';

type Summary = Awaited<ReturnType<typeof getCategorySummary>>;
type TxList = Awaited<ReturnType<typeof getRecentTransactionsWithDetails>>;

export function useDashboardData(rangeStart: Date, rangeEnd: Date) {
  const [summary, setSummary] = useState<Summary>([]);
  const [transactions, setTransactions] = useState<TxList>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [s, t] = await Promise.all([
      getCategorySummary(rangeStart, rangeEnd),
      getRecentTransactionsWithDetails(30),
    ]);
    setSummary(s);
    setTransactions(t);
    setLoading(false);
  }, [rangeStart, rangeEnd]);

  useEffect(() => {
    refresh();

    const channel = supabase
      .channel('realtime_dashboard_tartimlar')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tartimlar' }, () => refresh())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  return { summary, transactions, loading, refresh };
}