import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { getLogicalDate } from '@/lib/date/turno';
import type { BodyMeasurement, DailyLog, Workout } from '@/lib/supabase/database.types';
import { ProgressCharts, type ChartPoint } from '@/components/progreso/charts';
import { MeasurementForm } from '@/components/progreso/measurement-form';
import { StatTile } from '@/components/ui/stat';
import { ProgressBar } from '@/components/ui/progress';
import { perdidaTeoricaKg } from '@/lib/calc/metabolism';
import { fmtKg, fmtNum, fmtKcal } from '@/lib/utils';
import { Scale, Target, TrendingDown, Ruler, Dumbbell, Footprints } from 'lucide-react';

export const dynamic = 'force-dynamic';

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

export default async function ProgresoPage() {
  const session = await getSession();
  const profile = session!.profile!;
  const supabase = createClient();
  const fecha = getLogicalDate(new Date(), profile.hora_despertar ?? '17:30', profile.zona_horaria ?? undefined);

  const [measRes, logsRes, workoutsRes, stepsRes] = await Promise.all([
    supabase.from('body_measurements').select('*').eq('user_id', session!.userId).order('fecha'),
    supabase.from('daily_logs').select('*').eq('user_id', session!.userId).order('fecha'),
    supabase.from('workouts').select('estado').eq('user_id', session!.userId),
    supabase.from('step_logs').select('fecha, pasos, distancia').eq('user_id', session!.userId).order('fecha'),
  ]);

  const meas = (measRes.data ?? []) as BodyMeasurement[];
  const logs = (logsRes.data ?? []) as DailyLog[];
  const workouts = (workoutsRes.data ?? []) as Pick<Workout, 'estado'>[];
  const steps = (stepsRes.data ?? []) as { fecha: string; pasos: number | null; distancia: number | null }[];

  const withWeight = meas.filter((m) => m.peso != null);
  const pesoInicial = profile.peso_inicial ?? withWeight[0]?.peso ?? null;
  const pesoActual = withWeight[withWeight.length - 1]?.peso ?? pesoInicial;
  const objetivo = profile.objetivo_peso ?? null;
  const perdidos = pesoInicial != null && pesoActual != null ? pesoInicial - pesoActual : 0;
  const metaTotal = pesoInicial != null && objetivo != null ? pesoInicial - objetivo : 0;
  const pctMeta = metaTotal > 0 ? Math.min((perdidos / metaTotal) * 100, 100) : 0;

  const first = withWeight[0];
  const last = withWeight[withWeight.length - 1];
  const cambio = (k: keyof BodyMeasurement) =>
    first && last && first[k] != null && last[k] != null ? n(last[k]) - n(first[k]) : null;

  const deficitAcum = logs.reduce((s, l) => s + n(l.deficit), 0);
  const promCal = logs.length ? logs.reduce((s, l) => s + n(l.calorias_consumidas), 0) / logs.length : 0;
  const promNetos = logs.length ? logs.reduce((s, l) => s + n(l.carbohidratos_netos), 0) / logs.length : 0;
  const promProt = logs.length ? logs.reduce((s, l) => s + n(l.proteina), 0) / logs.length : 0;
  const promPasos = steps.length ? steps.reduce((s, l) => s + n(l.pasos), 0) / steps.length : 0;
  const entrenos = workouts.filter((w) => w.estado === 'completado').length;
  const kmTotales = steps.reduce((s, l) => s + n(l.distancia), 0);

  // Serie combinada para gráficos
  const byDate = new Map<string, ChartPoint>();
  const get = (f: string) => {
    if (!byDate.has(f)) byDate.set(f, { fecha: f });
    return byDate.get(f)!;
  };
  let acum = 0;
  for (const l of logs) {
    const p = get(l.fecha);
    p.deficit = n(l.deficit) || null;
    acum += n(l.deficit);
    p.deficitAcum = Math.round(acum);
    p.netos = n(l.carbohidratos_netos) || null;
    p.proteina = n(l.proteina) || null;
    p.calorias = n(l.calorias_consumidas) || null;
    p.cumplimiento = n(l.cumplimiento) || null;
  }
  for (const m of withWeight) {
    const p = get(m.fecha);
    p.peso = n(m.peso);
    if (m.cintura != null) p.cintura = n(m.cintura);
  }
  for (const s of steps) get(s.fecha).pasos = n(s.pasos) || null;
  const points = Array.from(byDate.values()).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Progreso</h1>
          <p className="mt-0.5 text-sm text-muted">Tu avance hacia la meta</p>
        </div>
        <MeasurementForm fecha={fecha} />
      </div>

      {/* Meta de peso */}
      <div className="card">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-muted"><Target className="h-4 w-4" /> Meta de peso</span>
          <span className="font-semibold">{fmtNum(pctMeta, 0)}%</span>
        </div>
        <ProgressBar value={pctMeta} max={100} />
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div><p className="text-xs text-muted">Inicial</p><p className="font-bold tabular-nums">{fmtKg(pesoInicial)}</p></div>
          <div><p className="text-xs text-brand-400">Actual</p><p className="font-bold tabular-nums text-brand-400">{fmtKg(pesoActual)}</p></div>
          <div><p className="text-xs text-muted">Objetivo</p><p className="font-bold tabular-nums">{fmtKg(objetivo)}</p></div>
        </div>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <StatTile label="Kg perdidos" icon={Scale} value={fmtKg(perdidos)} tone={perdidos > 0 ? 'good' : 'default'} />
        <StatTile label="Déficit acumulado" icon={TrendingDown} value={fmtKcal(deficitAcum)}
          sub={`≈ ${fmtNum(perdidaTeoricaKg(deficitAcum), 1)} kg teóricos`} />
        <StatTile label="Entrenamientos" icon={Dumbbell} value={fmtNum(entrenos)} />
        <StatTile label="Promedio calorías" value={fmtKcal(promCal)} />
        <StatTile label="Promedio carbos" value={`${fmtNum(promNetos, 1)}g`} />
        <StatTile label="Promedio proteína" value={`${fmtNum(promProt, 0)}g`} />
        <StatTile label="Promedio pasos" icon={Footprints} value={fmtNum(promPasos)} />
        <StatTile label="Km caminados" value={`${fmtNum(kmTotales, 1)} km`} />
        <StatTile label="Registros de peso" value={fmtNum(withWeight.length)} />
      </div>

      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-muted">
        La pérdida teórica (déficit ÷ 7.700) es una <strong>estimación</strong>. El peso real varía por agua, glucógeno, sodio, digestión y otros factores.
      </p>

      {/* Gráficos */}
      <div>
        <h2 className="section-title mb-3">Gráficos</h2>
        <ProgressCharts points={points} />
        <p className="mt-2 text-center text-xs text-muted">Usa promedios semanales para no malinterpretar las variaciones diarias.</p>
      </div>

      {/* Cambios de medidas */}
      <div className="card">
        <h3 className="mb-3 flex items-center gap-2 font-semibold"><Ruler className="h-4.5 w-4.5 text-aqua" /> Cambios de medidas</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([['cintura', 'Cintura'], ['abdomen', 'Abdomen'], ['pecho', 'Pecho'], ['cuello', 'Cuello'], ['brazo', 'Brazo'], ['cadera', 'Cadera'], ['muslo', 'Muslo'], ['grasa_corporal', '% Grasa']] as const).map(([k, label]) => {
            const c = cambio(k as keyof BodyMeasurement);
            return (
              <div key={k} className="stat-tile">
                <p className="text-[0.7rem] text-muted">{label}</p>
                <p className={'text-lg font-bold tabular-nums ' + (c == null ? 'text-slate-500' : c <= 0 ? 'text-brand-400' : 'text-warn')}>
                  {c == null ? '—' : `${c <= 0 ? '' : '+'}${fmtNum(c, 1)}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
