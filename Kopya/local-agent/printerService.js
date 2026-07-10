const net = require('net');
const { SerialPort } = require('serialport');

/**
 * NOT (Turkce karakterler): Varsayilan ZPL fontu (^CF0) tum yazicilarda
 * Ç/Ğ/İ/Ö/Ş/Ü karakterlerini duzgun basmayabilir. Yaziciniz garip semboller
 * basiyorsa yazici modelinize uygun bir codepage/UTF-8 komutu ekleyin
 * (ornegin ^CI28) ya da asagidaki metinleri ASCII tutun (varsayilan budur).
 */
function buildZPL({ mainCategoryCode, subCategoryName, weightKg, barcodeValue, printedAt }) {
  const dateStr = printedAt.toLocaleDateString('tr-TR');
  const timeStr = printedAt.toLocaleTimeString('tr-TR');

  return [
    '^XA',
    '^CF0,40',
    '^FO50,30^FDCAY TASNIF ETIKETI^FS',
    '^CF0,30',
    `^FO50,90^FD${mainCategoryCode} / ${subCategoryName}^FS`,
    `^FO50,130^FDNet Agirlik: ${weightKg.toFixed(2)} KG^FS`,
    `^FO50,170^FDTarih: ${dateStr}  Saat: ${timeStr}^FS`,
    '^BY3',
    '^FO50,220^BCN,100,Y,N,N',
    `^FD${barcodeValue}^FS`,
    '^XZ',
  ].join('\n');
}

/** ZPL'i ag uzerinden (TCP, genelde port 9100) yaziciya gonderir. Zebra ve
 *  pek cok endustriyel etiket yazici bu "raw port 9100" yontemini destekler. */
function printOverNetwork(zpl, { ip, port }) {
  return new Promise((resolve, reject) => {
    const socket = new net.Socket();
    const timeout = setTimeout(() => {
      socket.destroy();
      reject(new Error('Yaziciya baglanirken zaman asimi'));
    }, 5000);

    socket.connect(Number(port), ip, () => {
      socket.write(zpl, 'utf8', () => {
        clearTimeout(timeout);
        socket.end();
        resolve();
      });
    });

    socket.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });
}

/** ZPL'i seri/USB port uzerinden yaziciya gonderir. */
function printOverSerial(zpl, { path, baudRate }) {
  return new Promise((resolve, reject) => {
    const port = new SerialPort({ path, baudRate: Number(baudRate || 9600) }, (err) => {
      if (err) return reject(err);
      port.write(zpl, (writeErr) => {
        if (writeErr) return reject(writeErr);
        port.drain(() => {
          port.close();
          resolve();
        });
      });
    });
  });
}

async function printLabel(config, labelData) {
  const zpl = buildZPL(labelData);

  if (config.PRINTER_CONNECTION === 'SERIAL') {
    await printOverSerial(zpl, { path: config.PRINTER_SERIAL_PORT, baudRate: config.PRINTER_BAUD_RATE });
  } else {
    await printOverNetwork(zpl, { ip: config.PRINTER_IP, port: config.PRINTER_PORT });
  }
}

module.exports = { printLabel, buildZPL };
