'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Modal } from '@/components/ui/modal';
import { CheckCircle2, Ban, RotateCcw, Loader2 } from 'lucide-react';

const REASONS = ['Trabajo', 'Falta de tiempo', 'Enfermedad', 'Dolor', 'Gimnasio cerrado', 'Compromiso personal', 'Descanso necesario', 'Otro'];

export function WorkoutActions({ workoutId, estado }: { workoutId: string; estado: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [motivo, setMotivo] = useState('');

  async function complete() {
    setBusy(true);
    await supabase.from('workouts').update({
      estado: 'completado', cancelado: false, hora_fin: new Date().toTimeString().slice(0, 5),
    }).eq('id', workoutId);
    router.refresh();
    setBusy(false);
  }

  async function reopen() {
    setBusy(true);
    await supabase.from('workouts').update({ estado: 'pendiente', cancelado: false, motivo_cancelacion: null }).eq('id', workoutId);
    router.refresh();
    setBusy(false);
  }

  async function cancel() {
    setBusy(true);
    await supabase.from('workouts').update({ estado: 'cancelado', cancelado: true, motivo_cancelacion: motivo || 'Otro' }).eq('id', workoutId);
    setCancelOpen(false);
    router.refresh();
    setBusy(false);
  }

  if (estado === 'completado') {
    return (
      <button onClick={reopen} disabled={busy} className="btn-ghost w-full">
        <RotateCcw className="h-4 w-4" /> Reabrir entrenamiento
      </button>
    );
  }
  if (estado === 'cancelado') {
    return (
      <button onClick={reopen} disabled={busy} className="btn-ghost w-full">
        <RotateCcw className="h-4 w-4" /> Retomar entrenamiento
      </button>
    );
  }

  return (
    <>
      <div className="flex gap-2">
        <button onClick={complete} disabled={busy} className="btn-primary flex-1">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Completar entrenamiento
        </button>
        <button onClick={() => setCancelOpen(true)} className="btn-danger">
          <Ban className="h-4 w-4" /> Cancelar
        </button>
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancelar entrenamiento de hoy">
        <p className="mb-3 text-sm text-muted">Un entrenamiento cancelado queda en el historial con su motivo y no suma ejercicios ni calorías.</p>
        <div className="grid grid-cols-2 gap-2">
          {REASONS.map((r) => (
            <button key={r} onClick={() => setMotivo(r)} className={'btn-ghost text-xs ' + (motivo === r ? '!border-brand/50 !text-brand' : '')}>{r}</button>
          ))}
        </div>
        <button disabled={busy || !motivo} onClick={cancel} className="btn-danger btn-lg mt-4 w-full">Confirmar cancelación</button>
      </Modal>
    </>
  );
}
