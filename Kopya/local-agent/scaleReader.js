const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

/**
 * Kantar cihazindan gelen ham satiri agirlik + stabilite bilgisine cevirir.
 *
 * Cogu endustriyel kantar indikatoru (Toledo, Baykon, Dini Argeo vb.) surekli
 * modda (continuous mode) satir satir veri gonderir. Ornek formatlar:
 *   "ST,GS,+00012.34,kg"  -> stabil, brut, 12.34 kg
 *   "US,GS,+00008.10,kg"  -> stabil DEGIL, brut, 8.10 kg
 *
 * Cihazinizin protokolu farkliysa asagidaki regex'i cihaz kilavuzuna gore
 * guncelleyin. Emin degilseniz .env icinde SCALE_STABILITY_MODE=SOFTWARE
 * birakin; bu durumda stabilite yazilimsal olarak hesaplanir (index.js).
 */
function parseLine(rawLine) {
  const line = rawLine.trim();

  const weightMatch = line.match(/([+-]?\d+\.?\d*)\s*kg/i);
  if (!weightMatch) return null;

  const weightKg = Math.abs(parseFloat(weightMatch[1]));
  if (Number.isNaN(weightKg)) return null;

  let hardwareStable = null;
  if (/^ST[,\s]/i.test(line)) hardwareStable = true;
  else if (/^US[,\s]/i.test(line)) hardwareStable = false;

  return { weightKg, hardwareStable };
}

class ScaleReader {
  constructor(config, onReading) {
    this.config = config;
    this.onReading = onReading;
    this.port = null;
  }

  start() {
    this.port = new SerialPort({
      path: this.config.SCALE_SERIAL_PORT,
      baudRate: Number(this.config.SCALE_BAUD_RATE || 9600),
      dataBits: Number(this.config.SCALE_DATA_BITS || 8),
      parity: this.config.SCALE_PARITY || 'none',
      stopBits: Number(this.config.SCALE_STOP_BITS || 1),
      autoOpen: true,
    });

    const parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

    this.port.on('open', () => {
      console.log(`[ScaleReader] Kantar baglantisi acildi: ${this.config.SCALE_SERIAL_PORT}`);
    });

    this.port.on('error', (err) => {
      console.error('[ScaleReader] Seri port hatasi:', err.message);
    });

    parser.on('data', (rawLine) => {
      const reading = parseLine(rawLine);
      if (reading) this.onReading(reading);
    });
  }

  stop() {
    if (this.port?.isOpen) this.port.close();
  }
}

module.exports = { ScaleReader, parseLine };
