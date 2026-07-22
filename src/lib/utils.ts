/** Une clases condicionalmente (equivalente ligero de clsx). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function fmtNum(n: number | null | undefined, dec = 0): string {
  if (n == null || Number.isNaN(n)) return '—';
  return n.toLocaleString('es-CL', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export function fmtKg(n: number | null | undefined): string {
  if (n == null) return '—';
  return `${fmtNum(n, 1)} kg`;
}

export function fmtKcal(n: number | null | undefined): string {
  if (n == null) return '—';
  return `${fmtNum(Math.round(n))} kcal`;
}

export function fmtMinutes(min: number | null | undefined): string {
  if (min == null) return '—';
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h <= 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

export function pct(part: number, total: number): number {
  if (!total) return 0;
  return clamp(Math.round((part / total) * 100), 0, 999);
}

export function todayCLISO(): string {
  return new Date().toISOString().slice(0, 10);
}
