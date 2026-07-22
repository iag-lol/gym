import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { getUserMetrics } from '@/lib/data/metrics';
import type { Goal } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { GoalCreate } from '@/components/metas/goal-create';
import { ProgressBar } from '@/components/ui/progress';
import { cn, fmtNum } from '@/lib/utils';
import { Target, CalendarClock, TrendingDown } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Metas' };

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

function diasRestantes(fin: string | null): number | null {
  if (!fin) return null;
  const ms = new Date(fin).getTime() - Date.now();
  return Math.ceil(ms / 86400000);
}

export default async function MetasPage() {
  const session = await getSession();
  const supabase = createClient();
  const [goalsRes, metrics] = await Promise.all([
    supabase.from('goals').select('*').eq('user_id', session!.userId).order('created_at'),
    getUserMetrics(supabase, session!.userId, session!.profile!),
  ]);
  const goals = (goalsRes.data ?? []) as Goal[];

  return (
    <div className="animate-fade-in">
      <BackHeader title="Metas" subtitle="Objetivos y proyección" action={<GoalCreate />} />

      {goals.length === 0 && (
        <div className="card text-center text-sm text-muted">Aún no tienes metas. Crea tu primera meta de 12 semanas.</div>
      )}

      <div className="space-y-3">
        {goals.map((g) => {
          const restantes = diasRestantes(g.fecha_fin);
          let progreso = 0;
          let actualTxt = '';
          if (g.tipo === 'peso') {
            const perdidos = metrics.peso_perdido;
            const total = n(g.valor_inicial) - n(g.valor_objetivo);
            progreso = total > 0 ? Math.min((perdidos / total) * 100, 100) : 0;
            actualTxt = `${fmtNum(n(g.valor_inicial) - perdidos, 1)} ${g.unidad}`;
          } else {
            const current = (metrics as unknown as Record<string, number>)[g.tipo ?? ''] ?? 0;
            progreso = n(g.valor_objetivo) > 0 ? Math.min((current / n(g.valor_objetivo)) * 100, 100) : 0;
            actualTxt = `${fmtNum(current, 1)} / ${fmtNum(n(g.valor_objetivo), 0)} ${g.unidad}`;
          }
          const riesgo = restantes != null && restantes >= 0 && progreso < 100 && progreso < (1 - restantes / 84) * 100 - 15;

          return (
            <div key={g.id} className="card">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="h-4.5 w-4.5 text-brand" />
                  <h3 className="font-semibold">{g.nombre}</h3>
                </div>
                <span className={cn('chip', g.estado === 'completada' ? 'bg-brand/15 text-brand-400' : 'bg-white/[0.06] text-muted')}>{g.estado}</span>
              </div>
              <ProgressBar value={progreso} max={100} color={progreso >= 100 ? '#22d39a' : riesgo ? '#f59e0b' : '#2dd4bf'} />
              <div className="mt-2 flex items-center justify-between text-xs text-muted">
                <span className="flex items-center gap-1"><TrendingDown className="h-3.5 w-3.5" /> {actualTxt}</span>
                <span className="font-semibold">{fmtNum(progreso, 0)}%</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                {restantes != null ? (
                  <span className="flex items-center gap-1 text-muted"><CalendarClock className="h-3.5 w-3.5" /> {restantes >= 0 ? `${restantes} días restantes` : 'Plazo cumplido'}</span>
                ) : <span />}
                {riesgo && <span className="chip bg-warn/15 text-warn">Riesgo de atraso</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mt-4">
        <p className="text-xs text-muted">
          Tras completar las 12 semanas puedes activar el <strong>Modo mantenimiento</strong> en Configuración para recalcular calorías y reducir gradualmente el déficit.
        </p>
      </div>
    </div>
  );
}
