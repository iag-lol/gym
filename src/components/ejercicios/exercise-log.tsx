'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { WorkoutExercise } from '@/lib/supabase/database.types';
import { Modal } from '@/components/ui/modal';
import { cn, fmtNum } from '@/lib/utils';
import { Check, Timer, Dumbbell, Pencil } from 'lucide-react';

const CARDIO_NAMES = ['Caminadora', 'Elíptica', 'Eliptica'];

export function ExerciseLog({ ex }: { ex: WorkoutExercise }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const isCardio = CARDIO_NAMES.some((c) => (ex.nombre_snapshot ?? '').includes(c)) || (ex.duracion_min ?? 0) > 0 && !ex.series_planificadas;
  const done = ex.series_realizadas != null || ex.duracion_min != null && ex.calorias != null;

  const [f, setF] = useState({
    duracion: ex.duracion_min?.toString() ?? '',
    velocidad: ex.velocidad?.toString() ?? '',
    inclinacion: ex.inclinacion?.toString() ?? '',
    distancia: ex.distancia?.toString() ?? '',
    peso: ex.peso_kg?.toString() ?? '',
    series: ex.series_realizadas?.toString() ?? ex.series_planificadas?.toString() ?? '',
    reps: ex.repeticiones_realizadas ?? ex.repeticiones_planificadas ?? '',
    fcProm: ex.frecuencia_promedio?.toString() ?? '',
    fcMax: ex.frecuencia_maxima?.toString() ?? '',
    calReloj: ex.calorias_reloj?.toString() ?? '',
    esfuerzo: ex.esfuerzo?.toString() ?? '',
    dolor: ex.dolor ?? '',
    obs: ex.observaciones ?? '',
  });

  function up<K extends keyof typeof f>(k: K, v: string) {
    setF((s) => ({ ...s, [k]: v }));
  }

  async function save() {
    setBusy(true);
    const patch: Record<string, unknown> = {
      esfuerzo: f.esfuerzo ? parseInt(f.esfuerzo, 10) : null,
      dolor: f.dolor || null,
      observaciones: f.obs || null,
      frecuencia_promedio: f.fcProm ? parseInt(f.fcProm, 10) : null,
      frecuencia_maxima: f.fcMax ? parseInt(f.fcMax, 10) : null,
      calorias_reloj: f.calReloj ? parseFloat(f.calReloj) : null,
    };
    if (isCardio) {
      patch.duracion_min = f.duracion ? parseFloat(f.duracion) : null;
      patch.velocidad = f.velocidad ? parseFloat(f.velocidad) : null;
      patch.inclinacion = f.inclinacion ? parseFloat(f.inclinacion) : null;
      patch.distancia = f.distancia ? parseFloat(f.distancia) : null;
      patch.calorias = f.calReloj ? parseFloat(f.calReloj) : null;
    } else {
      patch.peso_kg = f.peso ? parseFloat(f.peso) : null;
      patch.series_realizadas = f.series ? parseInt(f.series, 10) : null;
      patch.repeticiones_realizadas = f.reps || null;
    }
    await supabase.from('workout_exercises').update(patch).eq('id', ex.id);
    setOpen(false);
    router.refresh();
    setBusy(false);
  }

  return (
    <>
      <div className={cn('card-flat flex items-center gap-3 p-3', done && 'border-brand/25')}>
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', done ? 'bg-brand/20 text-brand' : 'bg-white/[0.05] text-muted')}>
          {isCardio ? <Timer className="h-4.5 w-4.5" /> : <Dumbbell className="h-4.5 w-4.5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{ex.nombre_snapshot}</p>
          <p className="text-xs text-muted">
            {isCardio
              ? `${ex.duracion_min ?? ex.duracion_min ?? '—'} min${ex.inclinacion ? ` · incl. ${ex.inclinacion}%` : ''}`
              : `${ex.series_planificadas ?? '—'} series · ${ex.repeticiones_planificadas ?? '—'} reps${ex.peso_kg ? ` · ${fmtNum(ex.peso_kg, 1)} kg` : ''}`}
          </p>
        </div>
        <button onClick={() => setOpen(true)} className="rounded-lg bg-white/[0.05] p-2 text-slate-300 hover:bg-white/[0.1]">
          {done ? <Pencil className="h-4 w-4" /> : <Check className="h-4 w-4" />}
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={ex.nombre_snapshot ?? 'Registrar'}>
        <div className="grid grid-cols-2 gap-3">
          {isCardio ? (
            <>
              <F label="Duración (min)" v={f.duracion} on={(v) => up('duracion', v)} />
              <F label="Velocidad" v={f.velocidad} on={(v) => up('velocidad', v)} />
              <F label="Inclinación %" v={f.inclinacion} on={(v) => up('inclinacion', v)} />
              <F label="Distancia (km)" v={f.distancia} on={(v) => up('distancia', v)} />
            </>
          ) : (
            <>
              <F label="Peso (kg)" v={f.peso} on={(v) => up('peso', v)} />
              <F label="Series" v={f.series} on={(v) => up('series', v)} />
              <F label="Repeticiones" v={f.reps} on={(v) => up('reps', v)} type="text" />
              <F label="Esfuerzo 1-10" v={f.esfuerzo} on={(v) => up('esfuerzo', v)} />
            </>
          )}
          <F label="FC promedio" v={f.fcProm} on={(v) => up('fcProm', v)} />
          <F label="FC máxima" v={f.fcMax} on={(v) => up('fcMax', v)} />
          <F label="Calorías (reloj/equipo)" v={f.calReloj} on={(v) => up('calReloj', v)} />
          {isCardio && <F label="Esfuerzo 1-10" v={f.esfuerzo} on={(v) => up('esfuerzo', v)} />}
        </div>
        <div className="mt-3">
          <label className="label">Dolor o molestia</label>
          <input className="input" value={f.dolor} onChange={(e) => up('dolor', e.target.value)} placeholder="Opcional" />
        </div>
        <div className="mt-3">
          <label className="label">Observaciones</label>
          <input className="input" value={f.obs} onChange={(e) => up('obs', e.target.value)} placeholder="Opcional" />
        </div>
        <button disabled={busy} onClick={save} className="btn-primary btn-lg mt-4 w-full">Guardar registro</button>
      </Modal>
    </>
  );
}

function F({ label, v, on, type = 'number' }: { label: string; v: string; on: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} step="0.1" value={v} onChange={(e) => on(e.target.value)} />
    </div>
  );
}
