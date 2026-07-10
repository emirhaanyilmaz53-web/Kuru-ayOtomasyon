const STATES = Object.freeze({
  IDLE: 'IDLE',                             // Kantar bos / sifira yakin
  WEIGHING: 'WEIGHING',                     // Agirlik degisiyor, henuz stabil degil
  STABLE_BELOW: 'STABLE_BELOW',             // Stabil ama esigin altinda -> kilitli
  PRINTING: 'PRINTING',                     // Barkod yazdirma tetiklendi (tek seferlik)
  PRINTED_WAIT_CLEAR: 'PRINTED_WAIT_CLEAR', // Basildi, kantarin bosalmasi bekleniyor
});

/**
 * Her okumada sifirdan degerlendirilen, ongorulebilir bir karar agaci.
 * Amac: Ayni cuval kantarda dururken barkodun SADECE BIR KEZ basilmasini
 * garanti etmek ve 5 KG alti tartimlarin kesinlikle kilitli kalmasini saglamak.
 */
class WeighingStateMachine {
  constructor({ thresholdKg, idleResetThresholdKg }) {
    this.thresholdKg = thresholdKg;
    this.idleResetThresholdKg = idleResetThresholdKg;
    this.state = STATES.IDLE;
  }

  /**
   * @param {number} weightKg
   * @param {boolean} isStable
   * @returns {{state: string, printerLocked: boolean, shouldPrint: boolean}}
   */
  update(weightKg, isStable) {
    // Basim sonrasi / basim sirasinda: kantarin bosalmasini bekle
    if (this.state === STATES.PRINTING || this.state === STATES.PRINTED_WAIT_CLEAR) {
      this.state = weightKg <= this.idleResetThresholdKg ? STATES.IDLE : STATES.PRINTED_WAIT_CLEAR;
      return { state: this.state, printerLocked: true, shouldPrint: false };
    }

    if (weightKg <= this.idleResetThresholdKg) {
      this.state = STATES.IDLE;
      return { state: this.state, printerLocked: true, shouldPrint: false };
    }

    if (!isStable) {
      this.state = STATES.WEIGHING;
      return { state: this.state, printerLocked: true, shouldPrint: false };
    }

    if (weightKg < this.thresholdKg) {
      this.state = STATES.STABLE_BELOW;
      return { state: this.state, printerLocked: true, shouldPrint: false };
    }

    // Stabil ve esik ustu -> yazdirmaya gec (bu update cagrisinda SADECE bir kez)
    this.state = STATES.PRINTING;
    return { state: this.state, printerLocked: false, shouldPrint: true };
  }

  /** Yazdirma basarisiz olursa kilidi koru; tekrar denemek icin kantarin bosalip
   *  dolmasi gerekir (sessiz otomatik tekrar deneme yapmiyoruz - guvenlik tercihi). */
  markPrintFailed() {
    this.state = STATES.PRINTED_WAIT_CLEAR;
  }
}

module.exports = { WeighingStateMachine, STATES };
