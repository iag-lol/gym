import type { SupabaseClient } from '@supabase/supabase-js';
import type { Profile } from '@/lib/supabase/database.types';
import { TIMELINE_TEMPLATE, MEAL_TEMPLATES, ROUTINE } from '@/lib/seed/plan';
import { weekdayOf } from '@/lib/date/turno';

/** Macros aproximados por comida (referencia; se recalculan al editar ingredientes). */
const MEAL_MACROS: Record<string, { cal: number; prot: number; grasa: number; carb: number; fibra: number }> = {
  primera: { cal: 494, prot: 55, grasa: 26, carb: 9, fibra: 3.9 },
  principal: { cal: 610, prot: 73, grasa: 29, carb: 13.7, fibra: 6.4 },
  turno: { cal: 389, prot: 36, grasa: 24, carb: 6.4, fibra: 2.2 },
};

/**
 * Garantiza que existan los registros base de una jornada (día lógico):
 * línea de tiempo, comidas planificadas y entrenamiento del día.
 * Es idempotente: no duplica si ya existen.
 */
export async function ensureDay(
  supabase: SupabaseClient,
  userId: string,
  fecha: string,
  _profile: Profile | null,
): Promise<void> {
  await Promise.all([
    ensureTimeline(supabase, userId, fecha),
    ensureMeals(supabase, userId, fecha),
    ensureWorkout(supabase, userId, fecha),
    ensureDailyLog(supabase, userId, fecha),
  ]);
}

async function ensureTimeline(supabase: SupabaseClient, userId: string, fecha: string) {
  const { count } = await supabase
    .from('daily_timeline')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('fecha', fecha);
  if (count && count > 0) return;

  const rows = TIMELINE_TEMPLATE.map((t) => ({
    user_id: userId,
    fecha,
    titulo: t.titulo,
    descripcion: t.descripcion,
    hora_planificada: t.hora,
    tipo: t.tipo,
    orden: t.orden,
    estado: 'pendiente',
  }));
  await supabase.from('daily_timeline').insert(rows);
}

async function ensureMeals(supabase: SupabaseClient, userId: string, fecha: string) {
  const { count } = await supabase
    .from('meals')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('fecha', fecha);
  if (count && count > 0) return;

  const rows = MEAL_TEMPLATES.map((m) => {
    const macros = MEAL_MACROS[m.tipo] ?? MEAL_MACROS.principal!;
    return {
      user_id: userId,
      fecha,
      tipo: m.tipo,
      nombre: m.nombre,
      hora_planificada: m.hora,
      estado: 'pendiente',
      calorias: macros.cal,
      proteina: macros.prot,
      grasa: macros.grasa,
      carbohidratos: macros.carb,
      fibra: macros.fibra,
      carbohidratos_netos: Math.max(macros.carb - macros.fibra, 0),
    };
  });
  await supabase.from('meals').insert(rows);
}

async function ensureWorkout(supabase: SupabaseClient, userId: string, fecha: string) {
  const wd = weekdayOf(fecha);
  const day = ROUTINE.find((r) => r.weekday === wd);
  if (!day || day.descanso) return;

  const { count } = await supabase
    .from('workouts')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('fecha', fecha);
  if (count && count > 0) return;

  const { data: workout } = await supabase
    .from('workouts')
    .insert({
      user_id: userId,
      fecha,
      tipo: day.tipo,
      hora_inicio: '19:30',
      hora_fin: '21:00',
      estado: 'pendiente',
    })
    .select('id')
    .single();

  if (!workout) return;

  const exRows = day.ejercicios.map((e, idx) => ({
    user_id: userId,
    workout_id: workout.id,
    nombre_snapshot: e.nombre,
    orden: idx + 1,
    series_planificadas: e.series ?? null,
    repeticiones_planificadas: e.reps ?? null,
    duracion_min: e.duracionMin ?? null,
    inclinacion: e.inclinacion ? parseFloat(e.inclinacion) : null,
  }));
  await supabase.from('workout_exercises').insert(exRows);
}

async function ensureDailyLog(supabase: SupabaseClient, userId: string, fecha: string) {
  await supabase
    .from('daily_logs')
    .upsert({ user_id: userId, fecha }, { onConflict: 'user_id,fecha', ignoreDuplicates: true });
}
