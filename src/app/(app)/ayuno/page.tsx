import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { getLogicalDate } from '@/lib/date/turno';
import type { FastingSession } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { FastingWidget } from '@/components/hoy/fasting-widget';
import { StatTile } from '@/components/ui/stat';
import { fmtMinutes } from '@/lib/utils';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ayuno' };

export default async function AyunoPage() {
  const session = await getSession();
  const profile = session!.profile!;
  const supabase = createClient();
  const fecha = getLogicalDate(new Date(), profile.hora_despertar ?? '17:30', profile.zona_horaria ?? undefined);

  const { data } = await supabase.from('fasting_sessions').select('*').eq('user_id', session!.userId).order('fecha_inicio', { ascending: false });
  const sessions = (data ?? []) as FastingSession[];

  const active = sessions.find((s) => s.estado === 'activo') ?? null;
  const completados = sessions.filter((s) => s.estado === 'completado');
  const promedio = completados.length ? completados.reduce((s, x) => s + (x.duracion_real_min ?? 0), 0) / completados.length : 0;

  // Racha: ayunos completados consecutivos (por fecha desc)
  let racha = 0;
  for (const s of sessions) {
    if (s.estado === 'completado') racha++;
    else if (s.estado === 'cancelado') break;
  }

  return (
    <div className="animate-fade-in">
      <BackHeader title="Ayuno" subtitle="14h30 · 03:00 → 17:30" />

      <div className="mb-4">
        <FastingWidget session={active} fecha={fecha} planMin={profile ? 870 : 870} />
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <StatTile label="Completados" value={completados.length} tone="good" />
        <StatTile label="Promedio" value={fmtMinutes(promedio)} />
        <StatTile label="Racha" value={racha} />
      </div>

      <h2 className="section-title mb-2">Historial</h2>
      <div className="space-y-2">
        {sessions.length === 0 && <p className="card text-center text-sm text-muted">Aún no hay ayunos registrados.</p>}
        {sessions.map((s) => (
          <div key={s.id} className="card-flat flex items-center justify-between p-3">
            <div>
              <p className="text-sm font-semibold">{s.fecha}</p>
              <p className="text-xs text-muted">
                {s.fecha_inicio ? new Date(s.fecha_inicio).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : '—'}
                {s.fecha_fin ? ` → ${new Date(s.fecha_fin).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}` : ''}
                {s.motivo ? ` · ${s.motivo}` : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold tabular-nums">{fmtMinutes(s.duracion_real_min ?? s.duracion_planificada_min)}</p>
              <span className={cn('chip', s.estado === 'completado' ? 'bg-brand/15 text-brand-400' : s.estado === 'activo' ? 'bg-aqua/15 text-aqua' : 'bg-danger/15 text-red-300')}>{s.estado}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
