'use client';

interface TableTransaction {
  id: string;
  net_weight_kg: number;
  barcode_value: string;
  printed_at: string;
  print_success: boolean;
  stations?: { code: string; name: string } | null;
  main_categories?: { code: string; name: string } | null;
  sub_categories?: { code: string; name: string } | null;
}

interface TransactionsTableProps {
  transactions: TableTransaction[];
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-4 py-3">Tarih / Saat</th>
            <th className="px-4 py-3">İstasyon</th>
            <th className="px-4 py-3">Kategori</th>
            <th className="px-4 py-3">Alt Detay</th>
            <th className="px-4 py-3 text-right">Net Kilo</th>
            <th className="px-4 py-3">Barkod</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {transactions.map((t) => (
            <tr key={t.id} className="text-slate-300 hover:bg-slate-900/40">
              <td className="px-4 py-3 font-mono text-xs text-slate-400">
                {new Date(t.printed_at).toLocaleString('tr-TR')}
              </td>
              <td className="px-4 py-3">{t.stations?.name ?? '—'}</td>
              <td className="px-4 py-3">{t.main_categories?.code ?? '—'}</td>
              <td className="px-4 py-3">{t.sub_categories?.name ?? '—'}</td>
              <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-100">
                {t.net_weight_kg.toFixed(2)} kg
              </td>
              <td className="px-4 py-3 font-mono text-xs text-slate-500">{t.barcode_value}</td>
            </tr>
          ))}
          {transactions.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                Seçilen aralıkta işlem bulunamadı.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
