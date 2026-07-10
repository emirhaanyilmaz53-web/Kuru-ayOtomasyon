'use client';

import { useEffect, useState } from 'react';

interface StationHeaderProps {
  stationName: string;
  connected: boolean;
}

export function StationHeader({ stationName, connected }: StationHeaderProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex items-center justify-between border-b border-slate-800 pb-4">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Çay Tasnif Otomasyonu</h1>
        <p className="text-sm text-slate-400">{stationName}</p>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-mono text-lg tabular-nums text-slate-300">
          {now ? now.toLocaleTimeString('tr-TR') : '--:--:--'}
        </span>
        <span
          className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
            connected
              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
              : 'border-red-500/50 bg-red-500/10 text-red-400'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-400'}`} />
          {connected ? 'Bağlı' : 'Bağlantı Yok'}
        </span>
      </div>
    </header>
  );
}
