'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Footprints } from 'lucide-react';

export function StepsForm({ fecha }: { fecha: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [pasos, setPasos] = useState('');
  const [distancia, setDistancia] = useState('');
  const [fuente, setFuente] = useState<'manual' | 'reloj' | 'telefono'>('reloj');
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('step_logs').upsert(
      {
        user_id: userData.user!.id, fecha, pasos: parseInt(pasos || '0', 10),
        distancia: distancia ? parseFloat(distancia) : null, fuente,
        hora_registro: new Date().toISOString(),
      },
      { onConflict: 'user_id,fecha' },
    );
    setPasos('');
    setDistancia('');
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="card mb-4">
      <div className="mb-3 flex items-center gap-2">
        <Footprints className="h-4.5 w-4.5 text-brand" />
        <h3 className="font-semibold">Registrar pasos de hoy</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Pasos</label><input className="input" type="number" value={pasos} onChange={(e) => setPasos(e.target.value)} placeholder="10000" /></div>
        <div><label className="label">Distancia (km)</label><input className="input" type="number" step="0.1" value={distancia} onChange={(e) => setDistancia(e.target.value)} placeholder="7.2" /></div>
      </div>
      <label className="label mt-3">Fuente</label>
      <div className="grid grid-cols-3 gap-2">
        {(['reloj', 'telefono', 'manual'] as const).map((s) => (
          <button key={s} onClick={() => setFuente(s)} className={'btn text-xs ' + (fuente === s ? 'btn-primary' : 'btn-ghost')}>
            {s === 'reloj' ? 'Reloj' : s === 'telefono' ? 'Teléfono' : 'Manual'}
          </button>
        ))}
      </div>
      <button disabled={busy || !pasos} onClick={save} className="btn-primary btn-lg mt-4 w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
    </div>
  );
}
