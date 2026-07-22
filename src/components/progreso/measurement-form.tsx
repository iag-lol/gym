'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Modal } from '@/components/ui/modal';
import { Ruler, Loader2 } from 'lucide-react';

const FIELDS: { key: string; label: string }[] = [
  { key: 'peso', label: 'Peso (kg)' },
  { key: 'cintura', label: 'Cintura (cm)' },
  { key: 'abdomen', label: 'Abdomen (cm)' },
  { key: 'pecho', label: 'Pecho (cm)' },
  { key: 'cuello', label: 'Cuello (cm)' },
  { key: 'brazo', label: 'Brazo (cm)' },
  { key: 'cadera', label: 'Cadera (cm)' },
  { key: 'muslo', label: 'Muslo (cm)' },
  { key: 'grasa_corporal', label: '% Grasa' },
];

export function MeasurementForm({ fecha }: { fecha: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [obs, setObs] = useState('');

  async function save() {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const row: Record<string, unknown> = { user_id: userData.user!.id, fecha, observaciones: obs || null };
    for (const f of FIELDS) {
      const v = vals[f.key];
      if (v) row[f.key] = parseFloat(v);
    }
    await supabase.from('body_measurements').insert(row);
    setOpen(false);
    setVals({});
    setObs('');
    router.refresh();
    setBusy(false);
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <Ruler className="h-4 w-4" /> Registrar medidas
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Nueva medición corporal">
        <div className="grid grid-cols-3 gap-2">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="label text-[0.65rem]">{f.label}</label>
              <input
                className="input px-2 py-2 text-sm"
                type="number"
                step="0.1"
                value={vals[f.key] ?? ''}
                onChange={(e) => setVals((s) => ({ ...s, [f.key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <label className="label mt-3">Observaciones</label>
        <input className="input" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Opcional" />
        <button disabled={busy} onClick={save} className="btn-primary btn-lg mt-4 w-full">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Guardar medición
        </button>
      </Modal>
    </>
  );
}
