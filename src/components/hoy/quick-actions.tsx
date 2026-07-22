'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Modal } from '@/components/ui/modal';
import {
  Scale, Droplets, Coffee, Footprints, Plus, Watch, Ban, Loader2,
} from 'lucide-react';

type ActionKey = 'peso' | 'agua' | 'cafe' | 'pasos' | 'comida' | 'reloj' | 'cancelar' | null;

const CANCEL_REASONS = [
  'Trabajo', 'Falta de tiempo', 'Enfermedad', 'Dolor',
  'Gimnasio cerrado', 'Compromiso personal', 'Descanso necesario', 'Otro',
];

export function QuickActions({
  fecha,
  workoutId,
}: {
  fecha: string;
  workoutId: string | null;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState<ActionKey>(null);
  const [busy, setBusy] = useState(false);
  const [val, setVal] = useState('');
  const [val2, setVal2] = useState('');

  function launch(k: ActionKey) {
    setVal('');
    setVal2('');
    setOpen(k);
  }

  async function uid() {
    const { data } = await supabase.auth.getUser();
    return data.user!.id;
  }

  async function submit() {
    setBusy(true);
    const user_id = await uid();
    try {
      if (open === 'peso') {
        await supabase.from('body_measurements').insert({ user_id, fecha, peso: parseFloat(val) });
      } else if (open === 'agua') {
        await supabase.from('beverage_logs').insert({ user_id, fecha, tipo: 'agua', cantidad_ml: parseInt(val || '250', 10) });
      } else if (open === 'cafe') {
        await supabase.from('beverage_logs').insert({ user_id, fecha, tipo: 'cafe', cantidad_ml: parseInt(val || '200', 10), calorias: 2 });
      } else if (open === 'pasos') {
        await supabase.from('step_logs').upsert(
          { user_id, fecha, pasos: parseInt(val || '0', 10), fuente: 'manual', hora_registro: new Date().toISOString() },
          { onConflict: 'user_id,fecha' },
        );
      } else if (open === 'comida') {
        await supabase.from('meals').insert({
          user_id, fecha, tipo: 'extra', nombre: val || 'Consumo adicional', estado: 'consumida',
          calorias: parseFloat(val2 || '0'), hora_real: new Date().toTimeString().slice(0, 5),
        });
      } else if (open === 'reloj') {
        await supabase.from('daily_logs').upsert(
          { user_id, fecha, calorias_totales: parseFloat(val || '0') || null, calorias_activas: parseFloat(val2 || '0') || null },
          { onConflict: 'user_id,fecha' },
        );
      } else if (open === 'cancelar' && workoutId) {
        await supabase.from('workouts').update({
          estado: 'cancelado', cancelado: true, motivo_cancelacion: val || 'Otro',
        }).eq('id', workoutId);
      }
      setOpen(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const actions: { key: ActionKey; label: string; icon: typeof Scale; hide?: boolean }[] = [
    { key: 'peso', label: 'Peso', icon: Scale },
    { key: 'agua', label: 'Agua', icon: Droplets },
    { key: 'cafe', label: 'Café', icon: Coffee },
    { key: 'pasos', label: 'Pasos', icon: Footprints },
    { key: 'comida', label: 'Consumo', icon: Plus },
    { key: 'reloj', label: 'Reloj', icon: Watch },
    { key: 'cancelar', label: 'Cancelar', icon: Ban, hide: !workoutId },
  ];

  return (
    <>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {actions.filter((a) => !a.hide).map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.key}
              onClick={() => launch(a.key)}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.06] bg-ink-800/70 py-3 text-[0.68rem] font-medium text-slate-300 transition hover:border-brand/30 hover:text-brand active:scale-95"
            >
              <Icon className="h-5 w-5" />
              {a.label}
            </button>
          );
        })}
      </div>

      <Modal open={open === 'peso'} onClose={() => setOpen(null)} title="Registrar peso">
        <Field label="Peso (kg)" type="number" step="0.1" value={val} onChange={setVal} placeholder="84.5" />
        <SubmitBtn busy={busy} onClick={submit} />
      </Modal>

      <Modal open={open === 'agua'} onClose={() => setOpen(null)} title="Registrar agua">
        <div className="mb-3 flex gap-2">
          {[250, 500, 750].map((ml) => (
            <button key={ml} onClick={() => setVal(String(ml))} className={'btn-ghost flex-1 ' + (val === String(ml) ? '!border-brand/50 !text-brand' : '')}>{ml} ml</button>
          ))}
        </div>
        <Field label="Mililitros" type="number" value={val} onChange={setVal} placeholder="250" />
        <SubmitBtn busy={busy} onClick={submit} />
      </Modal>

      <Modal open={open === 'cafe'} onClose={() => setOpen(null)} title="Registrar café">
        <Field label="Mililitros" type="number" value={val} onChange={setVal} placeholder="200" />
        <SubmitBtn busy={busy} onClick={submit} />
      </Modal>

      <Modal open={open === 'pasos'} onClose={() => setOpen(null)} title="Registrar pasos">
        <Field label="Pasos de hoy" type="number" value={val} onChange={setVal} placeholder="10000" />
        <SubmitBtn busy={busy} onClick={submit} />
      </Modal>

      <Modal open={open === 'comida'} onClose={() => setOpen(null)} title="Agregar consumo">
        <Field label="Nombre" value={val} onChange={setVal} placeholder="Ej: Puñado de frutos secos" />
        <div className="mt-3" />
        <Field label="Calorías (kcal)" type="number" value={val2} onChange={setVal2} placeholder="180" />
        <SubmitBtn busy={busy} onClick={submit} />
      </Modal>

      <Modal open={open === 'reloj'} onClose={() => setOpen(null)} title="Calorías del reloj">
        <Field label="Calorías totales (opcional)" type="number" value={val} onChange={setVal} placeholder="2400" />
        <div className="mt-3" />
        <Field label="Calorías activas (opcional)" type="number" value={val2} onChange={setVal2} placeholder="600" />
        <p className="mt-2 text-xs text-muted">Elige el modo de cálculo en Configuración para usar estos valores en el déficit.</p>
        <SubmitBtn busy={busy} onClick={submit} />
      </Modal>

      <Modal open={open === 'cancelar'} onClose={() => setOpen(null)} title="Cancelar entrenamiento de hoy">
        <label className="label">Motivo</label>
        <div className="grid grid-cols-2 gap-2">
          {CANCEL_REASONS.map((r) => (
            <button key={r} onClick={() => setVal(r)} className={'btn-ghost text-xs ' + (val === r ? '!border-brand/50 !text-brand' : '')}>{r}</button>
          ))}
        </div>
        <button disabled={busy || !val} onClick={submit} className="btn-danger btn-lg mt-4 w-full">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Cancelar entrenamiento
        </button>
      </Modal>
    </>
  );
}

function Field({
  label, value, onChange, type = 'text', placeholder, step,
}: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; step?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} step={step} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoFocus />
    </div>
  );
}

function SubmitBtn({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <button disabled={busy} onClick={onClick} className="btn-primary btn-lg mt-4 w-full">
      {busy && <Loader2 className="h-4 w-4 animate-spin" />} Guardar
    </button>
  );
}
