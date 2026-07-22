'use client';

import { useState, useEffect } from 'react';
import type { ExerciseCatalog } from '@/lib/supabase/database.types';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';
import { Dumbbell, Timer, ChevronRight, CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react';

export function MachineCatalog({ items }: { items: ExerciseCatalog[] }) {
  const [sel, setSel] = useState<ExerciseCatalog | null>(null);
  const [known, setKnown] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      setKnown(JSON.parse(localStorage.getItem('machines_known') ?? '{}'));
    } catch { /* ignore */ }
  }, []);

  function mark(id: string, v: boolean) {
    const next = { ...known, [id]: v };
    setKnown(next);
    localStorage.setItem('machines_known', JSON.stringify(next));
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((m) => {
          const cardio = m.categoria === 'cardio';
          return (
            <button key={m.id} onClick={() => setSel(m)} className="card-flat flex items-center gap-3 p-3 text-left hover:border-brand/30">
              <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', cardio ? 'bg-aqua/15 text-aqua' : 'bg-brand/15 text-brand')}>
                {cardio ? <Timer className="h-5 w-5" /> : <Dumbbell className="h-5 w-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{m.nombre}</p>
                <p className="truncate text-xs text-muted">{m.musculos}</p>
              </div>
              {known[m.id] && <CheckCircle2 className="h-4 w-4 text-brand" />}
              <ChevronRight className="h-4 w-4 text-muted" />
            </button>
          );
        })}
      </div>

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.nombre ?? ''}>
        {sel && (
          <div className="space-y-3 text-sm">
            {sel.imagen_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sel.imagen_url} alt={sel.nombre} className="w-full rounded-xl object-cover" />
            )}
            <p className="text-muted">{sel.descripcion}</p>
            {sel.objetivo_plan && (
              <div className="rounded-xl border border-brand/25 bg-brand/10 p-3 text-brand-400">
                <p className="text-xs font-semibold">Objetivo en tu plan</p>
                <p className="text-sm">{sel.objetivo_plan}</p>
              </div>
            )}
            <Detail title="Posición inicial" v={sel.posicion_inicial} />
            <Detail title="Ajuste del asiento" v={sel.ajuste_asiento} />
            <Detail title="Movimiento" v={sel.movimiento} />
            <Detail title="Respiración" v={sel.respiracion} />
            {sel.errores_comunes && (
              <div className="rounded-xl bg-white/[0.04] p-3">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-warn"><AlertTriangle className="h-3.5 w-3.5" /> Errores comunes</p>
                <p className="text-slate-300">{sel.errores_comunes}</p>
              </div>
            )}
            {sel.advertencias && (
              <div className="rounded-xl border border-warn/25 bg-warn/10 p-3 text-warn">
                <p className="text-xs font-semibold">Advertencias</p>
                <p className="text-sm">{sel.advertencias}</p>
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button onClick={() => mark(sel.id, true)} className={'btn flex-1 ' + (known[sel.id] ? 'btn-primary' : 'btn-ghost')}>
                <CheckCircle2 className="h-4 w-4" /> Ya sé usarla
              </button>
              <button onClick={() => mark(sel.id, false)} className={'btn flex-1 ' + (!known[sel.id] ? 'btn-ghost !border-warn/40 !text-warn' : 'btn-ghost')}>
                <HelpCircle className="h-4 w-4" /> Revisar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

function Detail({ title, v }: { title: string; v: string | null }) {
  if (!v) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-muted">{title}</p>
      <p className="text-slate-200">{v}</p>
    </div>
  );
}
