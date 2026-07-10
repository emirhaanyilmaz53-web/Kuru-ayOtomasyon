'use client';

interface FeedTransaction {
  id: string;
  net_weight_kg: number;
  barcode_value: string;
  printed_at: string;
}

interface RecentTransactionsFeedProps {
  transactions: FeedTransaction[];
}

export function RecentTransactionsFeed({ transactions }: RecentTransactionsFeedProps) {
  if (!transactions || transactions.length === 0) {
    return <p className="text-sm text-slate-500">Henüz kayıtlı işlem yok.</p>;
  }

  return (
    <ul className="divide-y divide-slate-800">
      {transactions.map((t) => (
        <li key={t.id} className="flex items-center justify-between py-3 text-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-slate-800 px-2 py-1 font-mono text-xs text-slate-300">
              {t.barcode_value || '—'}
            </span>
            <span className="text-slate-400">
              {t.printed_at ? new Date(t.printed_at).toLocaleTimeString('tr-TR') : '--:--'}
            </span>
          </div>
          <span className="font-mono font-semibold tabular-nums text-slate-200">
            {typeof t.net_weight_kg === 'number' ? t.net_weight_kg.toFixed(2) : '0.00'} KG
          </span>
        </li>
      ))}
    </ul>
  );
}