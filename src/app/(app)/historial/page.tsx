import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import type { DailyLog, BodyMeasurement, Workout } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { ExportButtons, type ExportRow } from '@/components/historial/export-buttons';
import { logicalDateLabel } from '@/lib/date/turno';
import { cn, fmtNum } from '@/lib/utils';
import { Flame, Wheat, Footprints, TrendingDown, Dumbbell, Ban } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Historial' };

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

export default async function HistorialPage() {
  const session = await getSession();
  const supabase = createClient();

  const [logsRes, weightRes, workoutsRes] = await Promise.all([
    supabase.from('daily_logs').select('*').eq('user_id', session!.userId).order('fecha', { ascending: false }).limit(90),
    supabase.from('body_measurements').select('fecha, peso').eq('user_id', session!.userId).not('peso', 'is', null),
    supabase.from('workouts').select('fecha, estado, tipo').eq('user_id', session!.userId),
  ]);

  const logs = (logsRes.data ?? []) as DailyLog[];
  const weights = (weightRes.data ?? []) as Pick<BodyMeasurement, 'fecha' | 'peso'>[];
  const workouts = (workoutsRes.data ?? []) as Pick<Workout, 'fecha' | 'estado' | 'tipo'>[];

  const weightMap = new Map(weights.map((w) => [w.fecha, w.peso]));
  const workoutMap = new Map(workouts.map((w) => [w.fecha, w]));

  const rows: ExportRow[] = logs.map((l) => ({
    fecha: l.fecha,
    calorias: n(l.calorias_consumidas),
    carbos_netos: n(l.carbohidratos_netos),
    proteina: n(l.proteina),
    deficit: n(l.deficit),
    pasos: n(l.pasos),
    agua_ml: n(l.agua_ml),
    cumplimiento: n(l.cumplimiento),
    peso: weightMap.get(l.fecha) ?? null,
  }));

  return (
    <div className="animate-fade-in">
      <BackHeader title="Historial" subtitle={`${logs.length} jornadas`} action={<ExportButtons rows={rows} />} />

      <div className="space-y-2">
        {logs.map((l) => {
          const w = workoutMap.get(l.fecha);
          const peso = weightMap.get(l.fecha);
          return (
            <div key={l.id} className="card-flat p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold capitalize">{logicalDateLabel(l.fecha)}</p>
                <span className={cn('chip', n(l.cumplimiento) >= 80 ? 'bg-brand/15 text-brand-400' : n(l.cumplimiento) >= 50 ? 'bg-warn/15 text-warn' : 'bg-white/[0.06] text-muted')}>
                  {fmtNum(n(l.cumplimiento))}%
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5" /> {fmtNum(n(l.calorias_consumidas))} kcal</span>
                <span className="flex items-center gap-1"><Wheat className="h-3.5 w-3.5" /> {fmtNum(n(l.carbohidratos_netos), 1)}g</span>
                <span className="flex items-center gap-1"><TrendingDown className="h-3.5 w-3.5" /> {fmtNum(n(l.deficit))} déf.</span>
                <span className="flex items-center gap-1"><Footprints className="h-3.5 w-3.5" /> {fmtNum(n(l.pasos))}</span>
                {peso != null && <span>{fmtNum(n(peso), 1)} kg</span>}
                {w && (
                  <span className={cn('flex items-center gap-1', w.estado === 'cancelado' && 'text-warn')}>
                    {w.estado === 'cancelado' ? <Ban className="h-3.5 w-3.5" /> : <Dumbbell className="h-3.5 w-3.5" />}
                    {w.estado === 'cancelado' ? 'Cancelado' : w.estado === 'completado' ? 'Entrenó' : 'Pendiente'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {logs.length === 0 && <p className="card text-center text-sm text-muted">Aún no hay jornadas registradas.</p>}
      </div>
    </div>
  );
}
