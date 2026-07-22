'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Modal } from '@/components/ui/modal';
import { Plus, Loader2 } from 'lucide-react';

const TIPOS = [
  { key: 'peso', label: 'Peso objetivo', unidad: 'kg' },
  { key: 'cintura', label: 'Cintura', unidad: 'cm' },
  { key: 'pasos', label: 'Pasos diarios', unidad: 'pasos' },
  { key: 'entrenamientos', label: 'Entrenamientos/sem', unidad: 'sesiones' },
  { key: 'cardio', label: 'Cardio semanal', unidad: 'min' },
  { key: 'deficit', label: 'Déficit semanal', unidad: 'kcal' },
  { key: 'dias_keto', label: 'Días keto', unidad: 'días' },
  { key: 'ayunos', label: 'Ayunos semanales', unidad: 'ayunos' },
];

export function GoalCreate() {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tipo, setTipo] = useState('peso');
  const [nombre, setNombre] = useState('');
  const [inicial, setInicial] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [fin, setFin] = useState('');

  async function save() {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const t = TIPOS.find((x) => x.key === tipo)!;
    await supabase.from('goals').insert({
      user_id: userData.user!.id,
      nombre: nombre || t.label,
      tipo,
      valor_inicial: inicial ? parseFloat(inicial) : null,
      valor_objetivo: objetivo ? parseFloat(objetivo) : null,
      unidad: t.unidad,
      fecha_fin: fin || null,
      estado: 'activa',
    });
    setOpen(false);
    setNombre(''); setInicial(''); setObjetivo(''); setFin('');
    router.refresh();
    setBusy(false);
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary"><Plus className="h-4 w-4" /> Nueva meta</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Crear meta">
        <label className="label">Tipo</label>
        <select className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          {TIPOS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
        <label className="label mt-3">Nombre (opcional)</label>
        <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Bajar a 72 kg" />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div><label className="label">Valor inicial</label><input className="input" type="number" step="0.1" value={inicial} onChange={(e) => setInicial(e.target.value)} /></div>
          <div><label className="label">Valor objetivo</label><input className="input" type="number" step="0.1" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} /></div>
        </div>
        <label className="label mt-3">Fecha objetivo</label>
        <input className="input" type="date" value={fin} onChange={(e) => setFin(e.target.value)} />
        <button disabled={busy} onClick={save} className="btn-primary btn-lg mt-4 w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Guardar meta</button>
      </Modal>
    </>
  );
}
