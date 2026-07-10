import { supabase } from './client';
import type { MainCategory, SubCategory, StationState, CategorySummaryRow } from './types';

export async function getMainCategories(): Promise<MainCategory[]> {
  const { data, error } = await supabase
    .from('main_categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getSubCategories(mainCategoryId: string): Promise<SubCategory[]> {
  const { data, error } = await supabase
    .from('sub_categories')
    .select('*')
    .eq('main_category_id', mainCategoryId)
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getStationState(stationId: string): Promise<any> {
  const { data, error } = await supabase
    .from('tartimlar')
    .select('*')
    .eq('station_id', stationId)
    .order('created_at', { ascending: false })
    .maybeSingle();
    
  if (error) throw error;
  return data;
}

export async function setStationSelection(stationId: string, mainCategoryId: string, subCategoryId: string) {
  const { error } = await supabase.rpc('set_station_selection', {
    p_station_id: stationId,
    p_main_category_id: mainCategoryId,
    p_sub_category_id: subCategoryId,
  });
  if (error) throw error;
}

export async function getRecentTransactionsWithDetails(limit = 20, stationId?: string) {
  let query = supabase
    .from('tartimlar')
    .select(`
      id,
      agirlik,
      cay_turu,
      created_at,
      station_id
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (stationId) {
    query = query.eq('station_id', stationId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map(item => ({
    id: String(item.id),
    net_weight_kg: item.agirlik || 0,
    barcode_value: item.cay_turu || '',
    printed_at: item.created_at,
  }));
}

export async function getCategorySummary(start: Date, end: Date): Promise<CategorySummaryRow[]> {
  const { data, error } = await supabase.rpc('get_category_summary', {
    p_start: start.toISOString(),
    p_end: end.toISOString(),
  });
  if (error) throw error;
  return data ?? [];
}