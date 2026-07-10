'use client';

import { useState, useEffect } from 'react'; // Ekledik
import { StationHeader } from '@/components/StationHeader';
import { CategorySelector } from '@/components/CategorySelector';
import { WeightGauge } from '@/components/WeightGauge';
import { PrinterLockBanner } from '@/components/PrinterLockBanner';
import { RecentTransactionsFeed } from '@/components/RecentTransactionsFeed';
import { DashboardSummaryCards } from '@/components/DashboardSummaryCards';
import { useStationRealtime } from '@/hooks/useStationRealtime';
import { useStationTransactions } from '@/hooks/useStationTransactions';
import { getCategorySummary } from '@/lib/supabase/queries'; // Ekledik
import type { AgentStatus } from '@/lib/supabase/types';

const STATION_ID = process.env.NEXT_PUBLIC_STATION_ID ?? '1';
const STATION_NAME = process.env.NEXT_PUBLIC_STATION_NAME ?? 'EMVA ÇAY TASNİF OTOMASYONU';

export default function OperatorTerminalPage() {
  const { state, connected, agentOnline, refresh } = useStationRealtime(STATION_ID || null);
  const { transactions } = useStationTransactions(STATION_ID || null, 6);
  const [summary, setSummary] = useState<any[]>([]); // Dinamik state ekledik

  // Veriyi çekip güncelleyen fonksiyon
  const fetchSummary = async () => {
    const today = new Date();
    const start = new Date(today.setHours(0,0,0,0));
    const end = new Date(today.setHours(23,59,59,999));
    try {
      const data = await getCategorySummary(start, end);
      setSummary(data);
    } catch (err) {
      console.error("Özet yüklenemedi:", err);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [transactions]); // Her yeni işlemde raporu tazeler

  const effectiveStatus: AgentStatus = agentOnline ? state?.agent_status ?? 'OFFLINE' : 'OFFLINE';

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 p-6 bg-[#060b13] text-slate-100">
      <StationHeader stationName={STATION_NAME} connected={connected} />

      {/* Dinamik summary gönderiyoruz */}
      <DashboardSummaryCards summary={summary} stationId={STATION_ID} />

      <CategorySelector
        stationId={STATION_ID}
        selectedMainCategoryId={state?.selected_main_category_id ?? null}
        selectedSubCategoryId={state?.selected_sub_category_id ?? null}
        onSelectionChange={refresh}
      />

      <WeightGauge
        weightKg={state?.current_weight_kg ?? 0}
        printerLocked={state?.printer_locked ?? true}
        agentStatus={effectiveStatus}
      />

      <PrinterLockBanner printerLocked={state?.printer_locked ?? true} weightKg={state?.current_weight_kg ?? 0} />

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Son İşlemler</h2>
        <RecentTransactionsFeed transactions={transactions} />
      </section>
    </main>
  );
}