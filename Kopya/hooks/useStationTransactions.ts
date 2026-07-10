'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getRecentTransactionsWithDetails } from '@/lib/supabase/queries';

type TxList = Awaited<ReturnType<typeof getRecentTransactionsWithDetails>>;

export function useStationTransactions(stationId: string | null, limit = 6) {
  const [transactions, setTransactions] = useState<TxList>([]);

  const refresh = useCallback(async () => {
    if (!stationId) return;
    const data = await getRecentTransactionsWithDetails(limit, stationId);
    setTransactions(data);
  }, [stationId, limit]);

  useEffect(() => {
    if (!stationId) return;
    refresh();

    const channel = supabase
      .channel('realtime_tartimlar_feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tartimlar' },
        () => refresh()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [stationId, refresh]);

  return { transactions, refresh };
}