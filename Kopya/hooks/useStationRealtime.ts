'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getStationState } from '@/lib/supabase/queries';
import type { StationState } from '@/lib/supabase/types';

const AGENT_STALE_MS = 10_000;

export function useStationRealtime(stationId: string | null) {
  const [state, setState] = useState<StationState | null>(null);
  const [connected, setConnected] = useState(false);
  const [agentOnline, setAgentOnline] = useState(false);

  const refresh = useCallback(async () => {
    if (!stationId) return;
    const s = await getStationState(stationId);
    setState(s);
  }, [stationId]);

  useEffect(() => {
    if (!stationId) return;
    refresh();

    const channel = supabase
      .channel('realtime_tartimlar')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tartimlar' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            setState(null);
          } else {
            setState(payload.new as StationState);
          }
        }
      )
      .subscribe((status) => setConnected(status === 'SUBSCRIBED'));

    return () => {
      supabase.removeChannel(channel);
    };
  }, [stationId, refresh]);

  useEffect(() => {
    if (!state?.updated_at) {
      setAgentOnline(false);
      return;
    }
    const check = () => {
      const ageMs = Date.now() - new Date(state.updated_at).getTime();
      setAgentOnline(ageMs < AGENT_STALE_MS);
    };
    check();
    const timer = setInterval(check, 2000);
    return () => clearInterval(timer);
  }, [state?.updated_at]);

  return { state, connected, agentOnline, refresh };
}