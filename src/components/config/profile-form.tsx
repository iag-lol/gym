'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/lib/supabase/database.types';
import { mifflinStJeor } from '@/lib/calc/metabolism';
import { Loader2, Check, Trash2 } from 'lucide-react';
import { fmtNum } from '@/lib/utils';

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const supabase = createClient();
  const [f, setF] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function up<K extends keyof Profile>(k: K, v: Profile[K]) {
    setF((s) => ({ ...s, [k]: v }));
    setSaved(false);
  }

  const bmr = mifflinStJeor({
    sexo: (f.sexo_biologico as 'masculino' | 'femenino') ?? 'masculino',
    pesoKg: Number(f.peso_inicial ?? 85),
    alturaCm: Number(f.altura_cm ?? 165),
    edad: Number(f.edad ?? 30),
  });

  async function save() {
    setBusy(true);
    await supabase.from('profiles').update({
      nombre: f.nombre, app_nombre: f.app_nombre, sexo_biologico: f.sexo_biologico,
      edad: f.edad, altura_cm: f.altura_cm, peso_inicial: f.peso_inicial, objetivo_peso: f.objetivo_peso,
      limite_calorias: f.limite_calorias, limite_carbohidratos_netos: f.limite_carbohidratos_netos,
      meta_proteina_min: f.meta_proteina_min, meta_proteina_max: f.meta_proteina_max,
      meta_pasos: f.meta_pasos, meta_agua_ml: f.meta_agua_ml,
      frecuencia_cardiaca_min: f.frecuencia_cardiaca_min, frecuencia_cardiaca_max: f.frecuencia_cardiaca_max,
      factor_actividad: f.factor_actividad, metodo_calorias: f.metodo_calorias,
      hora_despertar: f.hora_despertar, hora_dormir: f.hora_dormir,
      turno_inicio: f.turno_inicio, turno_fin: f.turno_fin, modo_mantenimiento: f.modo_mantenimiento,
    }).eq('user_id', profile.user_id);
    setBusy(false);
    setSaved(true);
    router.refresh();
  }

  async function deleteAccount() {
    if (!confirm('¿Eliminar tu cuenta y todos tus datos? Esta acción no se puede deshacer.')) return;
    setDeleting(true);
    const res = await fetch('/api/delete-account', { method: 'POST' });
    if (res.ok) {
      await supabase.auth.signOut();
      router.push('/login');
    } else {
      const j = await res.json().catch(() => ({}));
      alert(j.error ?? 'No se pudo eliminar la cuenta. Configura SUPABASE_SERVICE_ROLE_KEY en el servidor.');
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Section title="Identidad">
        <Row><L t="Nombre"><input className="input" value={f.nombre ?? ''} onChange={(e) => up('nombre', e.target.value)} /></L>
          <L t="Nombre de la app"><input className="input" value={f.app_nombre ?? ''} onChange={(e) => up('app_nombre', e.target.value)} /></L></Row>
      </Section>

      <Section title="Datos corporales">
        <Row>
          <L t="Sexo biológico">
            <select className="input" value={f.sexo_biologico ?? 'masculino'} onChange={(e) => up('sexo_biologico', e.target.value as 'masculino' | 'femenino')}>
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
            </select>
          </L>
          <L t="Edad"><Num v={f.edad} on={(v) => up('edad', v)} /></L>
        </Row>
        <Row>
          <L t="Altura (cm)"><Num v={f.altura_cm} on={(v) => up('altura_cm', v)} step="0.1" /></L>
          <L t="Peso inicial (kg)"><Num v={f.peso_inicial} on={(v) => up('peso_inicial', v)} step="0.1" /></L>
          <L t="Peso objetivo (kg)"><Num v={f.objetivo_peso} on={(v) => up('objetivo_peso', v)} step="0.1" /></L>
        </Row>
        <p className="rounded-lg bg-brand/10 px-3 py-2 text-xs text-brand-400">
          Metabolismo basal (Mifflin-St Jeor): <strong>{fmtNum(bmr)} kcal/día</strong>
        </p>
      </Section>

      <Section title="Metas nutricionales">
        <Row>
          <L t="Límite calorías"><Num v={f.limite_calorias} on={(v) => up('limite_calorias', v)} /></L>
          <L t="Carbos netos máx (g)"><Num v={f.limite_carbohidratos_netos} on={(v) => up('limite_carbohidratos_netos', v)} /></L>
        </Row>
        <Row>
          <L t="Proteína mín (g)"><Num v={f.meta_proteina_min} on={(v) => up('meta_proteina_min', v)} /></L>
          <L t="Proteína máx (g)"><Num v={f.meta_proteina_max} on={(v) => up('meta_proteina_max', v)} /></L>
          <L t="Meta agua (ml)"><Num v={f.meta_agua_ml} on={(v) => up('meta_agua_ml', v)} /></L>
        </Row>
      </Section>

      <Section title="Actividad y cálculo">
        <Row>
          <L t="Meta de pasos"><Num v={f.meta_pasos} on={(v) => up('meta_pasos', v)} /></L>
          <L t="Factor actividad"><Num v={f.factor_actividad} on={(v) => up('factor_actividad', v)} step="0.05" /></L>
        </Row>
        <Row>
          <L t="FC mínima"><Num v={f.frecuencia_cardiaca_min} on={(v) => up('frecuencia_cardiaca_min', v)} /></L>
          <L t="FC máxima"><Num v={f.frecuencia_cardiaca_max} on={(v) => up('frecuencia_cardiaca_max', v)} /></L>
        </Row>
        <L t="Método de cálculo de calorías">
          <select className="input" value={f.metodo_calorias ?? 'modo3'} onChange={(e) => up('metodo_calorias', e.target.value as Profile['metodo_calorias'])}>
            <option value="modo1">Modo 1 — Reloj: calorías totales</option>
            <option value="modo2">Modo 2 — Reloj: calorías activas + basal</option>
            <option value="modo3">Modo 3 — Estimación (basal × factor + pasos)</option>
          </select>
        </L>
      </Section>

      <Section title="Horario del turno">
        <Row>
          <L t="Despertar"><Time v={f.hora_despertar} on={(v) => up('hora_despertar', v)} /></L>
          <L t="Dormir"><Time v={f.hora_dormir} on={(v) => up('hora_dormir', v)} /></L>
        </Row>
        <Row>
          <L t="Inicio turno"><Time v={f.turno_inicio} on={(v) => up('turno_inicio', v)} /></L>
          <L t="Fin turno"><Time v={f.turno_fin} on={(v) => up('turno_fin', v)} /></L>
        </Row>
      </Section>

      <label className="card-flat flex items-center justify-between p-3">
        <div>
          <p className="text-sm font-semibold">Modo mantenimiento</p>
          <p className="text-xs text-muted">Reduce gradualmente el déficit tras las 12 semanas.</p>
        </div>
        <input type="checkbox" checked={!!f.modo_mantenimiento} onChange={(e) => up('modo_mantenimiento', e.target.checked)} className="h-5 w-5 accent-brand" />
      </label>

      <div className="sticky bottom-20 z-10 md:bottom-4">
        <button onClick={save} disabled={busy} className="btn-primary btn-lg w-full shadow-glow">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
          {saved ? 'Guardado' : 'Guardar cambios'}
        </button>
      </div>

      <Section title="Zona de peligro">
        <button onClick={deleteAccount} disabled={deleting} className="btn-danger w-full">
          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Eliminar mi cuenta
        </button>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card space-y-3">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      {children}
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>;
}
function L({ t, children }: { t: string; children: React.ReactNode }) {
  return <div><label className="label">{t}</label>{children}</div>;
}
function Num({ v, on, step }: { v: number | null; on: (v: number) => void; step?: string }) {
  return <input className="input" type="number" step={step} value={v ?? ''} onChange={(e) => on(e.target.value === '' ? 0 : +e.target.value)} />;
}
function Time({ v, on }: { v: string | null; on: (v: string) => void }) {
  return <input className="input" type="time" value={(v ?? '').slice(0, 5)} onChange={(e) => on(e.target.value)} />;
}
