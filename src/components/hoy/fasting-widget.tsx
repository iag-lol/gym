'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { FastingSession } from '@/lib/supabase/database.types';
import { Ring } from '@/components/ui/progress';
import { Timer, Play, Square, Ban } from 'lucide-react';
import { fmtMinutes } from '@/lib/utils';

export function FastingWidget({
  session,
  fecha,
  planMin = 870,
}: {
  session: FastingSession | null;
  fecha: string;
  planMin?: number;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const active = session?.estado === 'activo';

  useEffect(() => {
    if (!active || !session?.fecha_inicio) return;
    const tick = () => {
      const start = new Date(session.fecha_inicio!).getTime();
      setElapsed(Math.max(0, Math.floor((Date.now() - start) / 60000)));
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [active, session?.fecha_inicio]);

  async function start() {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('fasting_sessions').insert({
      user_id: userData.user!.id,
      fecha,
      fecha_inicio: new Date().toISOString(),
      duracion_planificada_min: planMin,
      estado: 'activo',
    });
    router.refresh();
    setBusy(false);
  }

  async function finish(cancel = false) {
    if (!session) return;
    setBusy(true);
    const start = session.fecha_inicio ? new Date(session.fecha_inicio).getTime() : Date.now();
    const real = Math.floor((Date.now() - start) / 60000);
    await supabase
      .from('fasting_sessions')
      .update({
        fecha_fin: new Date().toISOString(),
        duracion_real_min: real,
        estado: cancel ? 'cancelado' : 'completado',
        interrupcion: cancel,
        motivo: cancel ? 'Cancelado por el usuario' : null,
      })
      .eq('id', session.id);
    router.refresh();
    setBusy(false);
  }

  const totalMin = session?.duracion_planificada_min ?? planMin;

  return (
    <div className="card">
      <div className="mb-3 flex items-center gap-2">
        <Timer className="h-4.5 w-4.5 text-brand" />
        <h3 className="font-semibold">Ayuno</h3>
        {active && <span className="chip bg-brand/15 text-brand-400 animate-pulse">Activo</span>}
      </div>

      {active ? (
        <div className="flex items-center gap-4">
          <Ring value={elapsed} max={totalMin} label={fmtMinutes(elapsed)} sublabel={`de ${fmtMinutes(totalMin)}`} />
          <div className="flex-1 space-y-2">
            <p className="text-xs text-muted">
              Inicio: {session?.fecha_inicio ? new Date(session.fecha_inicio).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : '—'}
            </p>
            <div className="flex gap-2">
              <button disabled={busy} onClick={() => finish(false)} className="btn-primary flex-1">
                <Square className="h-4 w-4" /> Finalizar
              </button>
              <button disabled={busy} onClick={() => finish(true)} className="btn-danger">
                <Ban className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Sin ayuno activo. Plan: {fmtMinutes(planMin)} (03:00 → 17:30).
          </p>
          <button disabled={busy} onClick={start} className="btn-primary">
            <Play className="h-4 w-4" /> Iniciar
          </button>
        </div>
      )}
    </div>
  );
}
