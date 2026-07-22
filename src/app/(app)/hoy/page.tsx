import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { ensureDay } from '@/lib/seed/ensure';
import { getDaySummary } from '@/lib/data/day';
import { getLogicalDate, logicalDateLabel } from '@/lib/date/turno';
import { StatTile } from '@/components/ui/stat';
import { ProgressBar } from '@/components/ui/progress';
import { TimelineList } from '@/components/hoy/timeline-list';
import { QuickActions } from '@/components/hoy/quick-actions';
import { FastingWidget } from '@/components/hoy/fasting-widget';
import { clasificarKeto } from '@/lib/calc/keto';
import { evaluarAlertas } from '@/lib/calc/alertas';
import { fmtKcal, fmtKg, fmtNum } from '@/lib/utils';
import {
  Flame, Scale, Wheat, Beef, Footprints, TrendingDown, Leaf, Trophy, Dumbbell,
  AlertTriangle, ListChecks,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HoyPage() {
  const session = await getSession();
  const profile = session!.profile!;
  const supabase = createClient();

  const fecha = getLogicalDate(new Date(), profile.hora_despertar ?? '17:30', profile.zona_horaria ?? undefined);
  await ensureDay(supabase, session!.userId, fecha, profile);
  const d = await getDaySummary(supabase, session!.userId, profile, fecha);

  const limite = profile.limite_calorias ?? 1800;
  const keto = clasificarKeto(d.carbosNetos);
  const variacion = d.pesoActual != null && d.pesoPrevio != null ? d.pesoActual - d.pesoPrevio : null;
  const metaPasos = profile.meta_pasos ?? 10000;

  const alertas = evaluarAlertas({
    calorias: d.caloriasConsumidas,
    limiteCalorias: limite,
    carbosNetos: d.carbosNetos,
    limiteCarbos: profile.limite_carbohidratos_netos ?? 30,
    proteina: d.proteina,
    metaProteinaMin: profile.meta_proteina_min ?? 130,
    deficitDiario: d.deficit,
  });

  const workout = d.workout;
  const workoutId = workout?.id ?? null;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-sm text-muted">Jornada · {logicalDateLabel(fecha)}</p>
        <h1 className="text-2xl font-bold tracking-tight">Hoy</h1>
      </div>

      {/* Alertas */}
      {alertas.length > 0 && (
        <div className="space-y-2">
          {alertas.map((a, i) => (
            <div
              key={i}
              className={
                'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ' +
                (a.nivel === 'danger'
                  ? 'border-danger/30 bg-danger/10 text-red-300'
                  : a.nivel === 'warn'
                    ? 'border-warn/30 bg-warn/10 text-warn'
                    : 'border-white/10 bg-white/[0.04] text-slate-300')
              }
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {a.mensaje}
            </div>
          ))}
        </div>
      )}

      {/* Resumen calorías */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">Calorías consumidas</p>
            <p className="text-3xl font-bold tabular-nums">
              {fmtNum(d.caloriasConsumidas)}
              <span className="text-base font-medium text-muted"> / {fmtNum(limite)}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Restantes</p>
            <p className={'text-xl font-bold tabular-nums ' + (d.caloriasRestantes < 0 ? 'text-red-400' : 'text-brand-400')}>
              {fmtNum(d.caloriasRestantes)}
            </p>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar value={d.caloriasConsumidas} max={limite} color={d.caloriasConsumidas > limite ? '#ef4444' : '#22d39a'} />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <StatTile label="Peso actual" icon={Scale} value={fmtKg(d.pesoActual)}
          sub={variacion != null ? `${variacion <= 0 ? '▼' : '▲'} ${fmtNum(Math.abs(variacion), 1)} kg / sem` : 'Sin datos previos'}
          tone={variacion != null && variacion <= 0 ? 'good' : 'default'} />
        <StatTile label="Carbos netos" icon={Wheat} value={`${fmtNum(d.carbosNetos, 1)} g`}
          sub={keto.etiqueta} tone={keto.nivel === 'verde' ? 'good' : keto.nivel === 'rojo' ? 'danger' : 'warn'} />
        <StatTile label="Proteína" icon={Beef} value={`${fmtNum(d.proteina, 0)} g`}
          sub={`Meta ${profile.meta_proteina_min}-${profile.meta_proteina_max} g`} />
        <StatTile label="Pasos" icon={Footprints} value={fmtNum(d.pasos)} sub={`Meta ${fmtNum(metaPasos)}`}
          tone={d.pasos >= metaPasos ? 'good' : 'default'} />
        <StatTile label="Déficit estimado" icon={TrendingDown} value={fmtKcal(d.deficit)}
          sub="Estimación" tone={d.deficit > 0 ? 'good' : 'warn'} />
        <StatTile label="Cumplimiento" icon={ListChecks} value={`${d.cumplimiento}%`}
          sub={`Racha ${d.diasRacha} días`} tone={d.cumplimiento >= 80 ? 'good' : d.cumplimiento >= 50 ? 'warn' : 'danger'} />
      </div>

      {/* Keto banner */}
      <div className="card flex items-center gap-3" style={{ borderColor: keto.color + '55' }}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: keto.color + '22', color: keto.color }}>
          <Leaf className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold" style={{ color: keto.color }}>{keto.etiqueta}</p>
          <p className="text-xs text-muted">{fmtNum(d.carbosNetos, 1)} g netos · límite {profile.limite_carbohidratos_netos} g</p>
        </div>
      </div>

      {/* Entrenamiento del día */}
      <div className="card flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
          <Dumbbell className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">
            {workout ? workout.tipo : 'Día de descanso'}
          </p>
          <p className="text-xs text-muted">
            {workout
              ? workout.estado === 'cancelado'
                ? `Cancelado · ${workout.motivo_cancelacion ?? ''}`
                : workout.estado === 'completado'
                  ? 'Completado'
                  : '19:30 – 21:00 · pendiente'
              : 'Sin entrenamiento programado'}
          </p>
        </div>
        {workout && (
          <a href="/ejercicios" className="chip bg-brand/15 text-brand-400">Ver</a>
        )}
      </div>

      {/* Ayuno */}
      <FastingWidget session={d.fasting} fecha={fecha} planMin={870} />

      {/* Accesos rápidos */}
      <div>
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted">
          <Flame className="h-4 w-4" /> Accesos rápidos
        </h2>
        <QuickActions fecha={fecha} workoutId={workoutId} />
      </div>

      {/* Línea de tiempo */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted">
            <Trophy className="h-4 w-4" /> Línea de tiempo de la jornada
          </h2>
        </div>
        <TimelineList items={d.timeline} horaDespertar={profile.hora_despertar ?? '17:30'} />
      </div>
    </div>
  );
}
