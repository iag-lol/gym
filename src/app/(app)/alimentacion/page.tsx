import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { ensureDay } from '@/lib/seed/ensure';
import { getLogicalDate } from '@/lib/date/turno';
import type { Meal, BeverageLog, KetoneLog as KLog } from '@/lib/supabase/database.types';
import { MealCard } from '@/components/alimentacion/meal-card';
import { AddConsumo } from '@/components/alimentacion/add-consumo';
import { KetoneLog } from '@/components/alimentacion/ketone-log';
import { StatTile } from '@/components/ui/stat';
import { Ring, ProgressBar } from '@/components/ui/progress';
import { clasificarKeto } from '@/lib/calc/keto';
import { fmtNum } from '@/lib/utils';
import { Droplets, Coffee, Wheat } from 'lucide-react';

export const dynamic = 'force-dynamic';

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

export default async function AlimentacionPage() {
  const session = await getSession();
  const profile = session!.profile!;
  const supabase = createClient();
  const fecha = getLogicalDate(new Date(), profile.hora_despertar ?? '17:30', profile.zona_horaria ?? undefined);
  await ensureDay(supabase, session!.userId, fecha, profile);

  const [mealsRes, bevRes, ketRes, weekRes] = await Promise.all([
    supabase.from('meals').select('*').eq('user_id', session!.userId).eq('fecha', fecha).order('hora_planificada'),
    supabase.from('beverage_logs').select('*').eq('user_id', session!.userId).eq('fecha', fecha),
    supabase.from('ketone_logs').select('*').eq('user_id', session!.userId).eq('fecha', fecha).order('hora', { ascending: false }).limit(1),
    supabase.from('daily_logs').select('fecha, carbohidratos_netos').eq('user_id', session!.userId).order('fecha', { ascending: false }).limit(7),
  ]);

  const meals = (mealsRes.data ?? []) as Meal[];
  const beverages = (bevRes.data ?? []) as BeverageLog[];
  const latestKet = ((ketRes.data ?? [])[0] as KLog) ?? null;

  const consumidas = meals.filter((m) => m.estado === 'consumida');
  const carbTotal = consumidas.reduce((s, m) => s + n(m.carbohidratos), 0);
  const fibra = consumidas.reduce((s, m) => s + n(m.fibra), 0);
  const netos = consumidas.reduce((s, m) => s + n(m.carbohidratos_netos), 0);
  const proteina = consumidas.reduce((s, m) => s + n(m.proteina), 0);
  const grasa = consumidas.reduce((s, m) => s + n(m.grasa), 0);
  const calorias = consumidas.reduce((s, m) => s + n(m.calorias), 0);
  const keto = clasificarKeto(netos);

  const limiteCarbos = profile.limite_carbohidratos_netos ?? 30;
  const week = (weekRes.data ?? []) as { fecha: string; carbohidratos_netos: number | null }[];
  const promedioSemanal = week.length ? week.reduce((s, w) => s + n(w.carbohidratos_netos), 0) / week.length : 0;
  const diasKeto = week.filter((w) => n(w.carbohidratos_netos) <= limiteCarbos).length;

  const agua = beverages.filter((b) => b.tipo === 'agua').reduce((s, b) => s + n(b.cantidad_ml), 0);
  const cafe = beverages.filter((b) => b.tipo === 'cafe').length;
  const metaAgua = profile.meta_agua_ml ?? 2500;

  const planeadas = meals.filter((m) => m.tipo !== 'extra');
  const extras = meals.filter((m) => m.tipo === 'extra');

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alimentación</h1>
          <p className="mt-0.5 text-sm text-muted">Plan cetogénico del día</p>
        </div>
        <AddConsumo fecha={fecha} />
      </div>

      {/* Control cetogénico */}
      <div className="card">
        <div className="flex items-center gap-4">
          <Ring value={netos} max={Math.max(limiteCarbos * 1.5, 45)} color={keto.color}
            label={`${fmtNum(netos, 0)}g`} sublabel="netos" />
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <Wheat className="h-4 w-4 text-muted" />
              <p className="text-sm font-semibold" style={{ color: keto.color }}>{keto.etiqueta}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <MiniStat label="Totales" v={`${fmtNum(carbTotal, 1)}g`} />
              <MiniStat label="Fibra" v={`${fmtNum(fibra, 1)}g`} />
              <MiniStat label="Meta" v={`${limiteCarbos}g`} />
            </div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Promedio semanal" value={`${fmtNum(promedioSemanal, 1)}g`} />
          <StatTile label="Días keto (7d)" value={`${diasKeto}/7`} tone={diasKeto >= 5 ? 'good' : 'default'} />
          <StatTile label="Proteína hoy" value={`${fmtNum(proteina, 0)}g`} />
          <StatTile label="Grasa hoy" value={`${fmtNum(grasa, 0)}g`} />
        </div>
      </div>

      {/* Cetonas */}
      <KetoneLog fecha={fecha} latest={latestKet} />

      {/* Comidas planificadas */}
      <div>
        <h2 className="section-title mb-3">Comidas del día</h2>
        <div className="space-y-3">
          {planeadas.map((m) => <MealCard key={m.id} meal={m} />)}
        </div>
      </div>

      {/* Consumos adicionales */}
      {extras.length > 0 && (
        <div>
          <h2 className="section-title mb-3">Consumos adicionales</h2>
          <div className="space-y-3">
            {extras.map((m) => <MealCard key={m.id} meal={m} />)}
          </div>
        </div>
      )}

      {/* Agua y café */}
      <div className="card">
        <div className="mb-3 flex items-center gap-2">
          <Droplets className="h-4.5 w-4.5 text-aqua" />
          <h3 className="font-semibold">Hidratación</h3>
        </div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">Agua</span>
          <span className="font-semibold tabular-nums">{fmtNum(agua)} / {fmtNum(metaAgua)} ml</span>
        </div>
        <ProgressBar value={agua} max={metaAgua} color="#2dd4bf" />
        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
          <Coffee className="h-4 w-4" /> {cafe} café(s) registrado(s)
        </div>
        <p className="mt-2 text-xs text-muted">Usa los accesos rápidos en “Hoy” para registrar agua y café al instante.</p>
      </div>
    </div>
  );
}

function MiniStat({ label, v }: { label: string; v: string }) {
  return (
    <div className="rounded-lg bg-ink-800/70 py-2">
      <p className="font-bold tabular-nums">{v}</p>
      <p className="text-muted">{label}</p>
    </div>
  );
}
