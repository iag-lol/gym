import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { addDays, format } from 'date-fns';

export const DEFAULT_TZ =
  process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE || 'America/Santiago';

/**
 * Convierte "HH:MM" o "HH:MM:SS" a minutos desde medianoche.
 */
export function timeToMinutes(time: string | null | undefined): number {
  if (!time) return 0;
  const [h = '0', m = '0'] = time.split(':');
  return parseInt(h, 10) * 60 + parseInt(m, 10);
}

export function minutesToTime(total: number): string {
  const t = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const m = t % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Devuelve la FECHA LÓGICA (jornada) para un instante dado, considerando el
 * turno nocturno. La jornada comienza a la hora de despertar (por defecto
 * 17:30). Todo lo que ocurra ANTES de la hora de despertar pertenece a la
 * jornada del día calendario anterior.
 *
 * Ejemplo: la comida de las 02:30 pertenece a la misma jornada que el
 * despertar de las 17:30 del día anterior.
 *
 * @returns fecha en formato 'yyyy-MM-dd'
 */
export function getLogicalDate(
  now: Date = new Date(),
  horaDespertar = '17:30',
  tz: string = DEFAULT_TZ,
): string {
  const zoned = toZonedTime(now, tz);
  const minutesNow = zoned.getHours() * 60 + zoned.getMinutes();
  const wakeMinutes = timeToMinutes(horaDespertar);

  // Si aún no llega la hora de despertar, seguimos en la jornada anterior.
  const logical = minutesNow < wakeMinutes ? addDays(zoned, -1) : zoned;
  return format(logical, 'yyyy-MM-dd');
}

/**
 * Etiqueta legible de la jornada (ej: "Jornada del lunes 22 jul").
 */
export function logicalDateLabel(fecha: string): string {
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const [y, m, d] = fecha.split('-').map(Number);
  const date = new Date(y!, (m ?? 1) - 1, d ?? 1);
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${dias[date.getDay()]} ${d} ${meses[(m ?? 1) - 1]}`;
}

/**
 * Día de la semana (0=domingo..6=sábado) de una fecha lógica.
 */
export function weekdayOf(fecha: string): number {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1).getDay();
}

/** ¿Es día de gimnasio? (lunes a viernes) */
export function isGymDay(fecha: string): boolean {
  const wd = weekdayOf(fecha);
  return wd >= 1 && wd <= 5;
}

/** Hora actual "HH:MM" en la zona horaria configurada. */
export function nowTime(tz: string = DEFAULT_TZ): string {
  return formatInTimeZone(new Date(), tz, 'HH:mm');
}

/** Minuto actual del día en la zona horaria (0-1439). */
export function nowMinutes(tz: string = DEFAULT_TZ): number {
  const s = formatInTimeZone(new Date(), tz, 'HH:mm');
  return timeToMinutes(s);
}

/**
 * Minutos "de jornada" desde la hora de despertar. Permite ordenar la línea
 * de tiempo aunque cruce la medianoche (17:30 -> 02:30 del día siguiente).
 */
export function shiftMinutes(time: string, horaDespertar = '17:30'): number {
  const base = timeToMinutes(horaDespertar);
  const t = timeToMinutes(time);
  return t >= base ? t - base : t + 1440 - base;
}
