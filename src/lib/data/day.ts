import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Profile, Meal, TimelineItem, Workout, StepLog, FastingSession, BodyMeasurement, BeverageLog,
} from '@/lib/supabase/database.types';
import { mifflinStJeor, calcularDeficit, type MetodoCalorias } from '@/lib/calc/metabolism';

export interface DaySummary {
  fecha: string;
  meals: Meal[];
  timeline: TimelineItem[];
  workout: (Workout & { ejercicios: unknown[] }) | null;
  step: StepLog | null;
  fasting: FastingSession | null;
  beverages: BeverageLog[];
  pesoActual: number | null;
  pesoPrevio: number | null;
  // Derivados
  caloriasConsumidas: number;
  caloriasRestantes: number;
  carbosNetos: number;
  proteina: number;
  grasa: number;
  agua_ml: number;
  bmr: number;
  deficit: number;
  metodo: MetodoCalorias;
  pasos: number;
  cumplimiento: number;
  diasRacha: number;
}

function num(n: unknown): number {
  const v = typeof n === 'string' ? parseFloat(n) : (n as number);
  return Number.isFinite(v) ? v : 0;
}

export async function getDaySummary(
  supabase: SupabaseClient,
  userId: string,
  profile: Profile,
  fecha: string,
): Promise<DaySummary> {
  const [mealsRes, timelineRes, workoutRes, stepRes, fastingRes, bevRes, weightRes, prevWeightRes, logsRes, todayLogRes] =
    await Promise.all([
      supabase.from('meals').select('*').eq('user_id', userId).eq('fecha', fecha).order('hora_planificada'),
      supabase.from('daily_timeline').select('*').eq('user_id', userId).eq('fecha', fecha).order('orden'),
      supabase.from('workouts').select('*, workout_exercises(*)').eq('user_id', userId).eq('fecha', fecha).maybeSingle(),
      supabase.from('step_logs').select('*').eq('user_id', userId).eq('fecha', fecha).maybeSingle(),
      supabase.from('fasting_sessions').select('*').eq('user_id', userId).order('fecha_inicio', { ascending: false }).limit(1),
      supabase.from('beverage_logs').select('*').eq('user_id', userId).eq('fecha', fecha),
      supabase.from('body_measurements').select('*').eq('user_id', userId).not('peso', 'is', null).order('fecha', { ascending: false }).limit(1),
      supabase.from('body_measurements').select('*').eq('user_id', userId).not('peso', 'is', null).lte('fecha', addDays(fecha, -7)).order('fecha', { ascending: false }).limit(1),
      supabase.from('daily_logs').select('fecha, cumplimiento').eq('user_id', userId).order('fecha', { ascending: false }).limit(30),
      supabase.from('daily_logs').select('calorias_totales, calorias_activas').eq('user_id', userId).eq('fecha', fecha).maybeSingle(),
    ]);

  const meals = (mealsRes.data ?? []) as Meal[];
  const timeline = (timelineRes.data ?? []) as TimelineItem[];
  const beverages = (bevRes.data ?? []) as BeverageLog[];
  const step = (stepRes.data as StepLog) ?? null;
  const fastingRaw = (fastingRes.data?.[0] as FastingSession) ?? null;
  const fasting = fastingRaw && fastingRaw.estado === 'activo' ? fastingRaw : (fastingRaw?.fecha === fecha ? fastingRaw : null);

  const consumidas = meals.filter((m) => m.estado === 'consumida');
  const caloriasComidas = consumidas.reduce((s, m) => s + num(m.calorias), 0);
  const caloriasBebidas = beverages.reduce((s, b) => s + num(b.calorias), 0);
  const caloriasConsumidas = Math.round(caloriasComidas + caloriasBebidas);
  const carbosNetos = round1(consumidas.reduce((s, m) => s + num(m.carbohidratos_netos), 0));
  const proteina = round1(consumidas.reduce((s, m) => s + num(m.proteina), 0));
  const grasa = round1(consumidas.reduce((s, m) => s + num(m.grasa), 0));
  const agua_ml = beverages.filter((b) => b.tipo === 'agua').reduce((s, b) => s + num(b.cantidad_ml), 0);

  const pesoActual = (weightRes.data?.[0] as BodyMeasurement)?.peso ?? profile.peso_inicial ?? null;
  const pesoPrevio = (prevWeightRes.data?.[0] as BodyMeasurement)?.peso ?? null;

  const bmr = mifflinStJeor({
    sexo: (profile.sexo_biologico as 'masculino' | 'femenino') ?? 'masculino',
    pesoKg: num(pesoActual ?? profile.peso_inicial ?? 85),
    alturaCm: num(profile.altura_cm ?? 165),
    edad: num(profile.edad ?? 30),
  });

  const metodo = (profile.metodo_calorias as MetodoCalorias) ?? 'modo3';
  const todayLog = todayLogRes.data as { calorias_totales: number | null; calorias_activas: number | null } | null;
  const { deficit } = calcularDeficit({
    metodo,
    bmr,
    factorActividad: num(profile.factor_actividad ?? 1.45),
    caloriasConsumidas,
    caloriasTotalesReloj: todayLog?.calorias_totales ?? null,
    caloriasActivasReloj: todayLog?.calorias_activas ?? null,
    pasos: step?.pasos ?? 0,
  });

  const limite = profile.limite_calorias ?? 1800;

  // Cumplimiento: comidas consumidas + entreno + pasos + keto
  const cumplimiento = computeCumplimiento({
    mealsTotal: meals.length,
    mealsHechas: consumidas.length + meals.filter((m) => m.estado === 'omitida').length,
    workoutOk: (workoutRes.data as Workout)?.estado === 'completado',
    esDiaGym: !!workoutRes.data && (workoutRes.data as Workout).estado !== 'cancelado',
    pasos: step?.pasos ?? 0,
    metaPasos: profile.meta_pasos ?? 10000,
    ketoOk: carbosNetos <= (profile.limite_carbohidratos_netos ?? 30),
  });

  const diasRacha = computeRacha((logsRes.data ?? []) as { fecha: string; cumplimiento: number | null }[]);

  return {
    fecha,
    meals,
    timeline,
    workout: (workoutRes.data as (Workout & { ejercicios: unknown[] })) ?? null,
    step,
    fasting,
    beverages,
    pesoActual,
    pesoPrevio,
    caloriasConsumidas,
    caloriasRestantes: Math.round(limite - caloriasConsumidas),
    carbosNetos,
    proteina,
    grasa,
    agua_ml,
    bmr,
    deficit,
    metodo,
    pasos: step?.pasos ?? 0,
    cumplimiento,
    diasRacha,
  };
}

function computeCumplimiento(i: {
  mealsTotal: number; mealsHechas: number; workoutOk: boolean; esDiaGym: boolean;
  pasos: number; metaPasos: number; ketoOk: boolean;
}): number {
  let score = 0;
  let weight = 0;
  // Comidas (40%)
  weight += 40;
  score += i.mealsTotal > 0 ? (i.mealsHechas / i.mealsTotal) * 40 : 0;
  // Pasos (25%)
  weight += 25;
  score += Math.min(i.pasos / (i.metaPasos || 1), 1) * 25;
  // Keto (20%)
  weight += 20;
  score += i.ketoOk ? 20 : 0;
  // Entrenamiento (15% si aplica)
  if (i.esDiaGym) {
    weight += 15;
    score += i.workoutOk ? 15 : 0;
  }
  return Math.round((score / weight) * 100);
}

function computeRacha(logs: { fecha: string; cumplimiento: number | null }[]): number {
  const sorted = [...logs].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  let racha = 0;
  for (const l of sorted) {
    if ((l.cumplimiento ?? 0) >= 70) racha++;
    else break;
  }
  return racha;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function addDays(fecha: string, days: number): string {
  const [y, m, d] = fecha.split('-').map(Number);
  const dt = new Date(y!, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().slice(0, 10);
}
