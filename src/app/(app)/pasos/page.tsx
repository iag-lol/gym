import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { getLogicalDate } from '@/lib/date/turno';
import type { StepLog } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { StepsForm } from '@/components/pasos/steps-form';
import { StatTile } from '@/components/ui/stat';
import { ProgressBar } from '@/components/ui/progress';
import { fmtNum } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pasos' };

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

export default async function PasosPage() {
  const session = await getSession();
  const profile = session!.profile!;
  const supabase = createClient();
  const fecha = getLogicalDate(new Date(), profile.hora_despertar ?? '17:30', profile.zona_horaria ?? undefined);
  const meta = profile.meta_pasos ?? 10000;

  const { data } = await supabase.from('step_logs').select('*').eq('user_id', session!.userId).order('fecha', { ascending: false }).limit(60);
  const logs = (data ?? []) as StepLog[];

  const last7 = logs.slice(0, 7);
  const prev7 = logs.slice(7, 14);
  const prom7 = last7.length ? last7.reduce((s, l) => s + n(l.pasos), 0) / last7.length : 0;
  const promPrev = prev7.length ? prev7.reduce((s, l) => s + n(l.pasos), 0) / prev7.length : 0;
  const mejor = logs.reduce((m, l) => Math.max(m, n(l.pasos)), 0);
  const totalMes = logs.slice(0, 30).reduce((s, l) => s + n(l.pasos), 0);

  // Racha de días cumpliendo meta
  let racha = 0;
  for (const l of logs) { if (n(l.pasos) >= meta) racha++; else break; }
  const compara = promPrev > 0 ? ((prom7 - promPrev) / promPrev) * 100 : null;

  return (
    <div className="animate-fade-in">
      <BackHeader title="Pasos" subtitle={`Meta ${fmtNum(meta)} pasos/día`} />
      <StepsForm fecha={fecha} />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <StatTile label="Promedio 7d" value={fmtNum(prom7)} tone={prom7 >= meta ? 'good' : 'default'} />
        <StatTile label="Racha meta" value={racha} />
        <StatTile label="Mejor día" value={fmtNum(mejor)} />
        <StatTile label="Total mes" value={fmtNum(totalMes)} />
        <StatTile label="vs semana previa" value={compara == null ? '—' : `${compara >= 0 ? '+' : ''}${fmtNum(compara, 0)}%`} tone={compara != null && compara >= 0 ? 'good' : 'warn'} />
      </div>

      <h2 className="section-title mb-2">Historial</h2>
      <div className="space-y-2">
        {logs.map((l) => (
          <div key={l.id} className="card-flat p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">{l.fecha}</span>
              <span className="tabular-nums">{fmtNum(n(l.pasos))} pasos</span>
            </div>
            <div className="mt-2"><ProgressBar value={n(l.pasos)} max={meta} color={n(l.pasos) >= meta ? '#22d39a' : '#2dd4bf'} height={5} /></div>
            <p className="mt-1 text-xs text-muted">{l.fuente}{l.distancia ? ` · ${fmtNum(n(l.distancia), 1)} km` : ''}</p>
          </div>
        ))}
        {logs.length === 0 && <p className="card text-center text-sm text-muted">Sin registros de pasos aún.</p>}
      </div>
    </div>
  );
}
