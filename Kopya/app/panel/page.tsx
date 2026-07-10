'use client';

import { useMemo, useState } from 'react';
import { DashboardSummaryCards } from '@/components/DashboardSummaryCards';
import { TransactionsTable } from '@/components/TransactionsTable';
import { useDashboardData } from '@/hooks/useDashboardData';

type RangePreset = 'today' | 'week' | 'month';

function getRange(preset: RangePreset) {
  const end = new Date();
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  if (preset === 'week') {
    const day = start.getDay();
    const diff = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - diff);
  } else if (preset === 'month') {
    start.setDate(1);
  }

  return { start, end };
}

const PRESETS: [RangePreset, string][] = [
  ['today', 'Bugün'],
  ['week', 'Bu Hafta'],
  ['month', 'Bu Ay'],
];

export default function DashboardPage() {
  const [preset, setPreset] = useState<RangePreset>('today');
  const { start, end } = useMemo(() => getRange(preset), [preset]);
  const { summary, transactions, loading } = useDashboardData(start, end);

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 p-6">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Patron Modu — Raporlama Paneli</h1>
          <p className="text-sm text-slate-400">Tüm istasyonlardan gelen tartımların canlı özeti</p>
        </div>
        <div className="flex gap-2">
          {PRESETS.map(([value, label]) => (
            <button
              key={value}
              onClick={() => setPreset(value)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                preset === value ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <p className="text-slate-500">Yükleniyor…</p>
      ) : (
        <>
          <DashboardSummaryCards summary={summary} />
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Son İşlemler</h2>
            <TransactionsTable transactions={transactions} />
          </section>
        </>
      )}
    </main>
  );
}
