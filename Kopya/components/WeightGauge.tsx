'use client';

import type { AgentStatus } from '@/lib/supabase/types';

interface WeightGaugeProps {
  weightKg: number;
  printerLocked: boolean;
  agentStatus: AgentStatus;
  thresholdKg?: number;
}

const STATUS_LABELS: Record<AgentStatus, string> = {
  OFFLINE: 'Kantar Bağlantısı Yok',
  IDLE: 'Kantar Boş — Bekleniyor',
  WEIGHING: 'Tartılıyor...',
  STABLE_BELOW: '5 KG Altı — Kilitli',
  PRINTING: 'Barkod Yazdırılıyor...',
  PRINTED_WAIT_CLEAR: 'Basıldı — Kantarı Boşaltın',
  PRINT_ERROR: 'Yazdırma Hatası!',
};

const STATUS_COLORS: Record<AgentStatus, string> = {
  OFFLINE: 'border-slate-700 bg-slate-800/40 text-slate-500',
  IDLE: 'border-slate-700 bg-slate-800/60 text-slate-300',
  WEIGHING: 'border-amber-400/60 bg-amber-500/10 text-amber-300',
  STABLE_BELOW: 'border-red-500/70 bg-red-500/10 text-red-400',
  PRINTING: 'border-emerald-400/70 bg-emerald-500/10 text-emerald-300',
  PRINTED_WAIT_CLEAR: 'border-emerald-400/70 bg-emerald-500/10 text-emerald-300',
  PRINT_ERROR: 'border-red-600 bg-red-600/15 text-red-300 animate-pulse',
};

export function WeightGauge({ weightKg, printerLocked, agentStatus, thresholdKg = 5 }: WeightGaugeProps) {
  return (
    <div className={`rounded-3xl border-2 p-8 text-center transition-colors duration-300 ${STATUS_COLORS[agentStatus]}`}>
      <p className="text-sm font-semibold uppercase tracking-widest opacity-80">{STATUS_LABELS[agentStatus]}</p>
      <p className="mt-2 font-mono text-7xl font-black tabular-nums">
        {weightKg.toFixed(2)}
        <span className="ml-2 text-3xl font-bold opacity-70">KG</span>
      </p>
      <p className="mt-3 text-sm opacity-70">Eşik: {thresholdKg.toFixed(2)} KG</p>
      {printerLocked && (
        <p className="mt-4 text-base font-bold">🔒 Yazıcı Kilitli — Minimum ağırlığı bekleyin</p>
      )}
    </div>
  );
}
