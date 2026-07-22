import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import { getUserMetrics } from '@/lib/data/metrics';
import type { Achievement } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { ProgressBar } from '@/components/ui/progress';
import * as Icons from 'lucide-react';
import { Lock } from 'lucide-react';
import { cn, fmtNum } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Logros' };

export default async function LogrosPage() {
  const session = await getSession();
  const supabase = createClient();
  const [achRes, metrics] = await Promise.all([
    supabase.from('achievements').select('*').order('orden'),
    getUserMetrics(supabase, session!.userId, session!.profile!),
  ]);
  const achievements = (achRes.data ?? []) as Achievement[];

  const items = achievements.map((a) => {
    const current = (metrics as unknown as Record<string, number>)[a.criterio ?? ''] ?? 0;
    const req = a.valor_requerido ?? 1;
    const progreso = Math.min((current / req) * 100, 100);
    const unlocked = current >= req;
    return { a, current, req, progreso, unlocked };
  });

  const desbloqueados = items.filter((i) => i.unlocked).length;

  return (
    <div className="animate-fade-in">
      <BackHeader title="Logros y medallas" subtitle={`${desbloqueados} de ${items.length} desbloqueados`} />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map(({ a, current, req, progreso, unlocked }) => {
          const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[a.icono ?? 'Award'] ?? Icons.Award;
          return (
            <div key={a.id} className={cn('card flex gap-3', !unlocked && 'opacity-80')}>
              <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', unlocked ? 'bg-brand/20 text-brand shadow-glow' : 'bg-white/[0.05] text-muted')}>
                {unlocked ? <Icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{a.nombre}</p>
                  {unlocked && <span className="chip bg-brand/15 text-brand-400">Logrado</span>}
                </div>
                <p className="mt-0.5 text-xs text-muted">{a.descripcion}</p>
                <div className="mt-2">
                  <ProgressBar value={progreso} max={100} color={unlocked ? '#22d39a' : '#3ee7ad'} height={5} />
                  <p className="mt-1 text-[0.65rem] text-muted">{fmtNum(Math.min(current, req), 1)} / {fmtNum(req, 0)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
