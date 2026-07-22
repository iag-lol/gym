import type { SupabaseClient } from '@supabase/supabase-js';
import type { Profile } from '@/lib/supabase/database.types';

export interface UserMetrics {
  peso_perdido: number;
  entrenamientos: number;
  dias_registrados: number;
  dias_keto: number;
  dias_bajo_limite: number;
  ayunos: number;
  dias_pasos_meta: number;
  km_totales: number;
  horas_cardio: number;
  cintura_reducida: number;
  cumplimiento_semanal: number;
}

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

/** Calcula todas las métricas agregadas usadas por logros y metas. */
export async function getUserMetrics(
  supabase: SupabaseClient,
  userId: string,
  profile: Profile,
): Promise<UserMetrics> {
  const [measRes, logsRes, workoutsRes, fastRes, stepsRes, cardioRes] = await Promise.all([
    supabase.from('body_measurements').select('fecha, peso, cintura').eq('user_id', userId).order('fecha'),
    supabase.from('daily_logs').select('fecha, carbohidratos_netos, calorias_consumidas, cumplimiento').eq('user_id', userId),
    supabase.from('workouts').select('estado').eq('user_id', userId),
    supabase.from('fasting_sessions').select('estado').eq('user_id', userId),
    supabase.from('step_logs').select('pasos, distancia').eq('user_id', userId),
    supabase.from('workout_exercises').select('duracion_min, nombre_snapshot').eq('user_id', userId),
  ]);

  const meas = (measRes.data ?? []) as { peso: number | null; cintura: number | null }[];
  const withWeight = meas.filter((m) => m.peso != null);
  const pesoInicial = profile.peso_inicial ?? withWeight[0]?.peso ?? 0;
  const pesoActual = withWeight[withWeight.length - 1]?.peso ?? pesoInicial;

  const withCintura = meas.filter((m) => m.cintura != null);
  const cinturaIni = withCintura[0]?.cintura ?? 0;
  const cinturaAct = withCintura[withCintura.length - 1]?.cintura ?? cinturaIni;

  const logs = (logsRes.data ?? []) as { carbohidratos_netos: number | null; calorias_consumidas: number | null; cumplimiento: number | null }[];
  const limiteCarbos = profile.limite_carbohidratos_netos ?? 30;
  const limiteCal = profile.limite_calorias ?? 1800;

  const workouts = (workoutsRes.data ?? []) as { estado: string }[];
  const fasts = (fastRes.data ?? []) as { estado: string }[];
  const steps = (stepsRes.data ?? []) as { pasos: number | null; distancia: number | null }[];
  const metaPasos = profile.meta_pasos ?? 10000;
  const cardio = (cardioRes.data ?? []) as { duracion_min: number | null; nombre_snapshot: string | null }[];

  return {
    peso_perdido: Math.max(n(pesoInicial) - n(pesoActual), 0),
    entrenamientos: workouts.filter((w) => w.estado === 'completado').length,
    dias_registrados: logs.length,
    dias_keto: logs.filter((l) => n(l.carbohidratos_netos) > 0 && n(l.carbohidratos_netos) <= limiteCarbos).length,
    dias_bajo_limite: logs.filter((l) => n(l.calorias_consumidas) > 0 && n(l.calorias_consumidas) <= limiteCal).length,
    ayunos: fasts.filter((f) => f.estado === 'completado').length,
    dias_pasos_meta: steps.filter((s) => n(s.pasos) >= metaPasos).length,
    km_totales: steps.reduce((a, s) => a + n(s.distancia), 0),
    horas_cardio: cardio.reduce((a, c) => a + n(c.duracion_min), 0) / 60,
    cintura_reducida: Math.max(n(cinturaIni) - n(cinturaAct), 0),
    cumplimiento_semanal: logs.length ? Math.max(...logs.map((l) => n(l.cumplimiento))) : 0,
  };
}
