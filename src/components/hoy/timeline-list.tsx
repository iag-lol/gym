'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { TimelineItem } from '@/lib/supabase/database.types';
import { shiftMinutes, nowMinutes, minutesToTime } from '@/lib/date/turno';
import { cn } from '@/lib/utils';
import {
  Check, SkipForward, Clock, ChevronRight, CircleDot, Sun, UtensilsCrossed,
  Dumbbell, Droplets, Moon, Timer, Briefcase,
} from 'lucide-react';

const TYPE_ICON: Record<string, typeof Sun> = {
  despertar: Sun,
  comida: UtensilsCrossed,
  gimnasio: Dumbbell,
  ducha: Droplets,
  turno: Briefcase,
  ayuno: Timer,
  sueno: Moon,
};

export function TimelineList({ items, horaDespertar }: { items: TimelineItem[]; horaDespertar: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState<string | null>(null);

  const now = nowMinutes();
  const nowShift = shiftMinutes(minutesToTime(now), horaDespertar);

  const nextId = useMemo(() => {
    const pending = items
      .filter((i) => i.estado === 'pendiente' && i.hora_planificada)
      .map((i) => ({ id: i.id, s: shiftMinutes(i.hora_planificada!.slice(0, 5), horaDespertar) }))
      .filter((i) => i.s >= nowShift)
      .sort((a, b) => a.s - b.s);
    return pending[0]?.id ?? null;
  }, [items, nowShift, horaDespertar]);

  async function setEstado(id: string, estado: 'completado' | 'omitido' | 'pendiente') {
    setBusy(id);
    const hora_real = estado === 'completado' ? minutesToTime(nowMinutes()) : null;
    await supabase.from('daily_timeline').update({ estado, hora_real }).eq('id', id);
    router.refresh();
    setBusy(null);
  }

  return (
    <ol className="relative space-y-2">
      {items.map((item) => {
        const Icon = TYPE_ICON[item.tipo ?? ''] ?? CircleDot;
        const planShift = item.hora_planificada ? shiftMinutes(item.hora_planificada.slice(0, 5), horaDespertar) : 0;
        const atrasado = item.estado === 'pendiente' && planShift < nowShift - 15;
        const isNext = item.id === nextId;
        const done = item.estado === 'completado';
        const skipped = item.estado === 'omitido';

        return (
          <li
            key={item.id}
            className={cn(
              'card-flat flex items-center gap-3 p-3 transition',
              isNext && 'border-brand/40 shadow-glow',
              done && 'opacity-70',
              skipped && 'opacity-50',
            )}
          >
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                done ? 'bg-brand/20 text-brand' : isNext ? 'bg-brand/15 text-brand' : 'bg-white/[0.05] text-muted',
              )}
            >
              <Icon className="h-4.5 w-4.5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={cn('truncate text-sm font-semibold', done && 'line-through decoration-brand/50')}>
                  {item.titulo}
                </span>
                {isNext && <span className="chip bg-brand/15 text-brand-400">Próxima</span>}
                {atrasado && <span className="chip bg-warn/15 text-warn">Atrasada</span>}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                <Clock className="h-3 w-3" />
                <span>{item.hora_planificada?.slice(0, 5)}</span>
                {item.hora_real && <span className="text-brand-400">· real {item.hora_real.slice(0, 5)}</span>}
              </div>
            </div>

            {item.estado === 'pendiente' ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  disabled={busy === item.id}
                  onClick={() => setEstado(item.id, 'completado')}
                  className="rounded-lg bg-brand/15 p-2 text-brand hover:bg-brand/25"
                  aria-label="Completar"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  disabled={busy === item.id}
                  onClick={() => setEstado(item.id, 'omitido')}
                  className="rounded-lg bg-white/[0.05] p-2 text-muted hover:bg-white/[0.1]"
                  aria-label="Omitir"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEstado(item.id, 'pendiente')}
                className="shrink-0 rounded-lg p-2 text-muted hover:bg-white/[0.06]"
                aria-label="Reabrir"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
