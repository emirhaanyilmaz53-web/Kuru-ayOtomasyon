'use client';

interface PrinterLockBannerProps {
  printerLocked: boolean;
  weightKg: number;
  thresholdKg?: number;
}

export function PrinterLockBanner({ printerLocked, weightKg, thresholdKg = 5 }: PrinterLockBannerProps) {
  if (!printerLocked) return null;
  if (weightKg <= 0.1) return null; // Kantar boşken banner gösterme

  return (
    <div
      role="alert"
      className="flex items-center gap-3 rounded-2xl border-2 border-red-500 bg-red-500/15 px-6 py-4 text-red-300 shadow-[0_0_30px_-10px_rgba(239,68,68,0.6)]"
    >
      <span className="text-3xl">⚠️</span>
      <div>
        <p className="text-lg font-bold">GEÇERSİZ TARTIM — {thresholdKg.toFixed(2)} KG ALTI</p>
        <p className="text-sm opacity-80">
          Barkod yazıcı otomatik olarak kilitlendi. Bu işlem kayıt altına alınmayacaktır.
        </p>
      </div>
    </div>
  );
}
