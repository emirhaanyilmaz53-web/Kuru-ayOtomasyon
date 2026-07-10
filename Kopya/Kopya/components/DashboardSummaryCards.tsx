'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { CategorySummaryRow } from '@/lib/supabase/types';

interface DashboardSummaryCardsProps {
  summary: CategorySummaryRow[];
  stationId?: string;
}

export function DashboardSummaryCards({ summary, stationId = '1' }: DashboardSummaryCardsProps) {
  const getTodayString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [liveSummary, setLiveSummary] = useState<CategorySummaryRow[]>(summary);
  const [loading, setLoading] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [allTimeStats, setAllTimeStats] = useState<Record<string, { weight: number; count: number }>>({});
  const [allTimeGrandTotal, setAllTimeGrandTotal] = useState<number>(0);

  const categoriesOrder = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];

  const fetchAllTimeCategoryTotals = async () => {
    const { data, error } = await supabase.from('transactions').select('main_category_id, sub_category_id, weight_kg').eq('station_id', stationId);
    if (!error && data) {
      const stats: Record<string, { weight: number; count: number }> = {};
      let grandTotal = 0;
      categoriesOrder.forEach(cat => { stats[cat] = { weight: 0, count: 0 }; });
      data.forEach((row) => {
        const cat = row.sub_category_id || row.main_category_id;
        if (cat && stats[cat] !== undefined) {
          stats[cat].weight += Number(row.weight_kg);
          stats[cat].count += 1;
          grandTotal += Number(row.weight_kg);
        }
      });
      setAllTimeStats(stats);
      setAllTimeGrandTotal(grandTotal);
    }
  };

  const fetchDateTotals = async (dateStr: string) => {
    setLoading(true);
    const startOfDay = `${dateStr}T00:00:00.000Z`;
    const endOfDay = `${dateStr}T23:59:59.999Z`;
    const { data, error } = await supabase.from('transactions').select('main_category_id, sub_category_id, weight_kg').eq('station_id', stationId).gte('created_at', startOfDay).lte('created_at', endOfDay);
    if (!error && data) {
      const newSummary: CategorySummaryRow[] = categoriesOrder.map((cat) => {
        const catRows = data.filter(r => r.sub_category_id === cat || r.main_category_id === cat);
        return {
          main_category_code: cat.startsWith('A') ? 'A' : 'B',
          sub_category_code: cat,
          sub_category_name: `${cat} Detay`,
          total_kg: catRows.reduce((sum, r) => sum + Number(r.weight_kg), 0).toString(),
          transaction_count: catRows.length
        };
      });
      setLiveSummary(newSummary);
    }
    setLoading(false);
  };

  useEffect(() => { 
    setLiveSummary(summary); 
  }, [summary]);

  useEffect(() => {
    if (selectedDate !== getTodayString()) return;
    const channel = supabase.channel('realtime-dashboard-totals').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'transactions' }, (payload) => {
      const newTx = payload.new;
      if (newTx && newTx.station_id === stationId) {
        setLiveSummary((prevRows) => {
          const idx = prevRows.findIndex((r) => r.sub_category_code === newTx.sub_category_id || r.main_category_code === newTx.main_category_id);
          if (idx > -1) {
            const updated = [...prevRows];
            updated[idx] = { ...updated[idx], total_kg: (Number(updated[idx].total_kg) + Number(newTx.weight_kg)).toString(), transaction_count: updated[idx].transaction_count + 1 };
            return updated;
          }
          return prevRows;
        });
      }
    }).subscribe();
    return () => { 
      supabase.removeChannel(channel); 
    };
  }, [stationId, selectedDate]);

  const grandTotalKg = liveSummary.reduce((sum, r) => sum + Number(r.total_kg), 0);
  const grandTotalCount = liveSummary.reduce((sum, r) => sum + Number(r.transaction_count), 0);
  const isToday = (selectedDate === getTodayString());

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1322] p-5 shadow-2xl relative">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 mb-5">
        <div className="flex items-center gap-2">
          <span className="text-lg">📈</span>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            {isToday ? 'Bugünün Toplam Tasnif Raporu' : `${selectedDate} Tarihli Tasnif Raporu`}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
          <button type="button" onClick={() => { fetchAllTimeCategoryTotals(); setIsModalOpen(true); }} className="bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 font-medium rounded-lg px-3 py-1 text-xs transition-colors flex items-center gap-1.5 shadow-md">
            🍃 Kuru Çay Üretimi
          </button>
          <input type="date" value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); fetchDateTotals(e.target.value); }} className="bg-[#0f192b] border border-slate-700 rounded-lg px-3 py-1 text-xs font-mono text-slate-200 focus:outline-none cursor-pointer" />
          {isToday ? (
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> CANLI
            </span>
          ) : (
            <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">GEÇMİŞ</span>
          )}
        </div>
      </div>
      
      <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 ${loading ? 'opacity-40' : ''}`}>
        {categoriesOrder.map((catCode) => {
          const rowData = liveSummary.find(r => r.sub_category_code === catCode || r.main_category_code === catCode);
          const weight = rowData ? Number(rowData.total_kg) : 0;
          const count = rowData ? Number(rowData.transaction_count) : 0;
          return (
            <div key={catCode} className="p-3 bg-[#0f192b] border border-slate-800/60 rounded-lg flex flex-col justify-between shadow-inner">
              <span className={`text-xs font-bold ${catCode.startsWith('A') ? 'text-teal-400' : 'text-indigo-400'}`}>{catCode} Kategorisi</span>
              <div className="my-1.5">
                <span className="text-xl font-mono font-black text-slate-100">{weight.toFixed(2)}</span>
                <span className="text-xs text-slate-400 ml-1">KG</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">{count} Çuval</span>
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-800/80 pt-3 flex justify-between text-xs sm:text-sm font-semibold text-slate-300 bg-[#080e1a] -mx-5 -mb-5 p-4 rounded-b-xl">
        <div>🏭 Seçili Günün Toplamı: <span className="font-mono font-black text-emerald-400">{grandTotalKg.toFixed(2)} KG</span></div>
        <div>📦 Toplam Sevkiyat: <span className="font-mono font-black text-slate-100">{grandTotalCount} Çuval</span></div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-[#0d1527] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-base font-bold text-emerald-400 flex items-center gap-1.5">🍃 Kuru Çay Toplam Üretim Havuzu (Tüm Zamanlar)</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200 text-sm font-bold font-mono p-1">✕</button>
            </div>
            <p className="text-xs text-slate-400 mb-4">Sistemin kurulduğu ilk günden itibaren kaydedilen **A1-B4** alt kategorilerinin bağımsız toplamları:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {categoriesOrder.map((cat) => {
                const data = allTimeStats[cat] || { weight: 0, count: 0 };
                return (
                  <div key={cat} className="p-3 bg-[#111c35] border border-slate-800 rounded-xl flex justify-between items-center">
                    <span className={`text-xs font-bold ${cat.startsWith('A') ? 'text-teal-400' : 'text-indigo-400'}`}>{cat} Toplamı:</span>
                    <div className="text-right">
                      <div className="font-mono font-bold text-slate-100 text-sm">{data.weight.toFixed(2)} KG</div>
                      <div className="text-[10px] text-slate-500">{data.count} Çuval</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-emerald-950/40 border border-emerald-500/20 rounded-xl flex justify-between items-center mt-5">
              <span className="text-sm font-bold text-emerald-300">📊 FABRİKA TOPLAM GENEL ÜRETİMİ</span>
              <span className="font-mono font-black text-emerald-200 text-lg">{allTimeGrandTotal.toFixed(2)} KG</span>
            </div>
            <button type="button" onClick={() => setIsModalOpen(false)} className="w-full mt-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-lg py-2 text-xs transition-colors">Paneli Kapat</button>
          </div>
        </div>
      )}
    </div>
  );
}