'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Modal } from '@/components/ui/modal';
import type { KetoneLog as KetoneLogType } from '@/lib/supabase/database.types';
import { Droplet, Plus, CheckCircle2 } from 'lucide-react';
import { fmtNum } from '@/lib/utils';

export function KetoneLog({ fecha, latest }: { fecha: string; latest: KetoneLogType | null }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [tipo, setTipo] = useState<'sangre' | 'orina'>('sangre');
  const [valor, setValor] = useState('');
  const [obs, setObs] = useState('');
  const [busy, setBusy] = useState(false);

  const confirmada = latest != null && (latest.valor ?? 0) >= 0.5;

  async function save() {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('ketone_logs').insert({
      user_id: userData.user!.id, fecha, tipo, valor: parseFloat(valor || '0'),
      hora: new Date().toTimeString().slice(0, 5), observaciones: obs || null,
    });
    setOpen(false);
    setValor('');
    setObs('');
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Droplet className="h-4.5 w-4.5 text-aqua" />
          <h3 className="font-semibold">Cetonas</h3>
        </div>
        <button onClick={() => setOpen(true)} className="btn-ghost text-xs"><Plus className="h-3.5 w-3.5" /> Registrar</button>
      </div>

      {confirmada ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-3 py-2 text-sm text-brand-400">
          <CheckCircle2 className="h-4 w-4" />
          Cetosis confirmada · {fmtNum(latest!.valor ?? 0, 1)} mmol/L ({latest!.tipo})
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          {latest
            ? `Última medición: ${fmtNum(latest.valor ?? 0, 1)} (${latest.tipo}). Registra una medición ≥ 0,5 para confirmar cetosis.`
            : 'Sin mediciones. El consumo bajo en carbohidratos es "compatible con cetosis", pero solo una medición válida la confirma.'}
        </p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Registrar cetonas">
        <label className="label">Tipo</label>
        <div className="mb-3 grid grid-cols-2 gap-2">
          {(['sangre', 'orina'] as const).map((t) => (
            <button key={t} onClick={() => setTipo(t)} className={'btn ' + (tipo === t ? 'btn-primary' : 'btn-ghost')}>
              {t === 'sangre' ? 'En sangre' : 'En orina'}
            </button>
          ))}
        </div>
        <label className="label">Valor (mmol/L)</label>
        <input className="input" type="number" step="0.1" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="1.2" />
        <label className="label mt-3">Observación</label>
        <input className="input" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Opcional" />
        <button disabled={busy || !valor} onClick={save} className="btn-primary btn-lg mt-4 w-full">Guardar</button>
      </Modal>
    </div>
  );
}
