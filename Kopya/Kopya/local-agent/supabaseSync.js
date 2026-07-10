const { createClient } = require('@supabase/supabase-js');

function createAgentSupabaseClient(config) {
  return createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

async function pushLiveState(supabase, stationId, { weightKg, isStable, printerLocked, agentStatus }) {
  const { error } = await supabase
    .from('station_state')
    .update({
      current_weight_kg: weightKg,
      is_stable: isStable,
      printer_locked: printerLocked,
      agent_status: agentStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('station_id', stationId);

  if (error) console.error('[SupabaseSync] station_state guncellenemedi:', error.message);
}

async function getActiveSelection(supabase, stationId) {
  const { data, error } = await supabase
    .from('station_state')
    .select('selected_main_category_id, selected_sub_category_id')
    .eq('station_id', stationId)
    .maybeSingle();

  if (error) {
    console.error('[SupabaseSync] Secim okunamadi:', error.message);
    return null;
  }
  return data;
}

async function fetchCategoryLabels(supabase, mainCategoryId, subCategoryId) {
  const [{ data: main }, { data: sub }] = await Promise.all([
    supabase.from('main_categories').select('code, name').eq('id', mainCategoryId).single(),
    supabase.from('sub_categories').select('code, name').eq('id', subCategoryId).single(),
  ]);
  return { main, sub };
}

async function recordTransaction(supabase, transaction) {
  const { data, error } = await supabase.from('transactions').insert(transaction).select().single();
  if (error) throw error;
  return data;
}

module.exports = {
  createAgentSupabaseClient,
  pushLiveState,
  getActiveSelection,
  fetchCategoryLabels,
  recordTransaction,
};
