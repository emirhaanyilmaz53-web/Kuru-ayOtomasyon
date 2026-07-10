export function formatKg(value: number): string {
  return `${value.toFixed(2)} kg`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR');
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('tr-TR');
}
