require('dotenv').config();
const { ScaleReader } = require('./scaleReader');
const { WeighingStateMachine } = require('./stateMachine');
const { printLabel } = require('./printerService');
const {
  createAgentSupabaseClient,
  pushLiveState,
  getActiveSelection,
  fetchCategoryLabels,
  recordTransaction,
} = require('./supabaseSync');

const config = process.env;
const REQUIRED_VARS = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'STATION_ID', 'SCALE_SERIAL_PORT'];

for (const key of REQUIRED_VARS) {
  if (!config[key]) {
    console.error(`[Agent] Eksik ortam degiskeni: ${key}. .env dosyasini kontrol edin.`);
    process.exit(1);
  }
}

const supabase = createAgentSupabaseClient(config);
const stationId = config.STATION_ID;

const stabilityWindow = [];
const SAMPLE_COUNT = Number(config.STABILITY_SAMPLE_COUNT || 5);
const TOLERANCE_KG = Number(config.STABILITY_TOLERANCE_KG || 0.02);
const THRESHOLD_KG = Number(config.WEIGHT_THRESHOLD_KG || 5.0);
const IDLE_RESET_KG = Number(config.IDLE_RESET_THRESHOLD_KG || 1.0);

function computeSoftwareStability(weightKg) {
  stabilityWindow.push(weightKg);
  if (stabilityWindow.length > SAMPLE_COUNT) stabilityWindow.shift();
  if (stabilityWindow.length < SAMPLE_COUNT) return false;
  const max = Math.max(...stabilityWindow);
  const min = Math.min(...stabilityWindow);
  return max - min <= TOLERANCE_KG;
}

let sequenceCounter = 0;
function generateBarcodeValue(stationCode, subCategoryCode) {
  sequenceCounter += 1;
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14); // YYYYMMDDHHmmss
  return `${stationCode}-${subCategoryCode}-${stamp}-${String(sequenceCounter).padStart(3, '0')}`;
}

const stateMachine = new WeighingStateMachine({ thresholdKg: THRESHOLD_KG, idleResetThresholdKg: IDLE_RESET_KG });

let lastStateSentAt = 0;
const STATE_PUSH_INTERVAL_MS = 250; // Supabase'e asiri istek atmamak icin hafif limit

async function handleReading(reading) {
  const isStable =
    config.SCALE_STABILITY_MODE === 'AUTO' && reading.hardwareStable !== null
      ? reading.hardwareStable
      : computeSoftwareStability(reading.weightKg);

  const { state, printerLocked, shouldPrint } = stateMachine.update(reading.weightKg, isStable);

  const now = Date.now();
  if (now - lastStateSentAt > STATE_PUSH_INTERVAL_MS || shouldPrint) {
    lastStateSentAt = now;
    await pushLiveState(supabase, stationId, { weightKg: reading.weightKg, isStable, printerLocked, agentStatus: state });
  }

  if (shouldPrint) {
    await handlePrintTrigger(reading.weightKg);
  }
}

async function handlePrintTrigger(weightKg) {
  try {
    const selection = await getActiveSelection(supabase, stationId);

    if (!selection?.selected_main_category_id || !selection?.selected_sub_category_id) {
      console.warn('[Agent] Kategori secimi yapilmamis - yazdirma atlandi.');
      stateMachine.markPrintFailed();
      await pushLiveState(supabase, stationId, { weightKg, isStable: true, printerLocked: true, agentStatus: 'STABLE_BELOW' });
      return;
    }

    const { main, sub } = await fetchCategoryLabels(supabase, selection.selected_main_category_id, selection.selected_sub_category_id);
    const barcodeValue = generateBarcodeValue(config.STATION_CODE || 'IST', sub.code);
    const printedAt = new Date();

    await printLabel(config, { mainCategoryCode: main.code, subCategoryName: sub.name, weightKg, barcodeValue, printedAt });

    await recordTransaction(supabase, {
      station_id: stationId,
      main_category_id: selection.selected_main_category_id,
      sub_category_id: selection.selected_sub_category_id,
      net_weight_kg: weightKg,
      barcode_value: barcodeValue,
      print_success: true,
      printed_at: printedAt.toISOString(),
    });

    console.log(`[Agent] Barkod basildi ve kayit olusturuldu: ${barcodeValue} (${weightKg.toFixed(2)} kg)`);

    await pushLiveState(supabase, stationId, { weightKg, isStable: true, printerLocked: true, agentStatus: 'PRINTED_WAIT_CLEAR' });
  } catch (err) {
    console.error('[Agent] Yazdirma/kayit sirasinda hata:', err.message);
    stateMachine.markPrintFailed();
    await pushLiveState(supabase, stationId, { weightKg, isStable: true, printerLocked: true, agentStatus: 'PRINT_ERROR' });
  }
}

console.log('[Agent] Cay Tasnif Local Agent baslatiliyor...');
console.log(`[Agent] Istasyon: ${stationId}`);
console.log(`[Agent] Kantar portu: ${config.SCALE_SERIAL_PORT} @ ${config.SCALE_BAUD_RATE || 9600} baud`);
console.log(`[Agent] Esik: ${THRESHOLD_KG} kg, Kararlilik modu: ${config.SCALE_STABILITY_MODE || 'SOFTWARE'}`);

const reader = new ScaleReader(config, (reading) => {
  handleReading(reading).catch((err) => console.error('[Agent] Reading isleme hatasi:', err));
});

reader.start();

process.on('SIGINT', () => {
  console.log('\n[Agent] Kapatiliyor...');
  reader.stop();
  process.exit(0);
});
