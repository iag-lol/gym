'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { NOTIFICATION_DEFAULTS, SHOPPING_DEFAULTS } from '@/lib/seed/plan';
import { Activity, Loader2 } from 'lucide-react';

export default function BienvenidaPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre: '',
    sexo_biologico: 'masculino' as 'masculino' | 'femenino',
    edad: 30,
    peso_inicial: 85,
    altura_cm: 165,
    objetivo_peso: 72,
    meta_pasos: 10000,
  });

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) throw new Error('Sesión no encontrada');

      // 1) Perfil
      const { error: pErr } = await supabase.from('profiles').upsert(
        {
          user_id: user.id,
          nombre: form.nombre || null,
          sexo_biologico: form.sexo_biologico,
          edad: form.edad,
          peso_inicial: form.peso_inicial,
          altura_cm: form.altura_cm,
          objetivo_peso: form.objetivo_peso,
          meta_pasos: form.meta_pasos,
          onboarding_completo: true,
        },
        { onConflict: 'user_id' },
      );
      if (pErr) throw pErr;

      // 2) Medición inicial (peso de partida)
      await supabase.from('body_measurements').insert({
        user_id: user.id,
        fecha: new Date().toISOString().slice(0, 10),
        peso: form.peso_inicial,
        observaciones: 'Medición inicial',
      });

      // 3) Meta de 12 semanas
      const fin = new Date();
      fin.setDate(fin.getDate() + 84);
      await supabase.from('goals').insert({
        user_id: user.id,
        nombre: 'Meta de 12 semanas',
        tipo: 'peso',
        valor_inicial: form.peso_inicial,
        valor_objetivo: form.objetivo_peso,
        unidad: 'kg',
        fecha_fin: fin.toISOString().slice(0, 10),
        estado: 'activa',
      });

      // 4) Notificaciones por defecto
      await supabase.from('notification_settings').upsert(
        NOTIFICATION_DEFAULTS.map((n) => ({ user_id: user.id, ...n, activo: true })),
        { onConflict: 'user_id,clave', ignoreDuplicates: true },
      );

      // 5) Lista de compras base
      await supabase.from('shopping_items').insert(
        SHOPPING_DEFAULTS.map((s) => ({ user_id: user.id, ...s })),
      );

      // 6) Inicializar logros
      const { data: achievements } = await supabase.from('achievements').select('id');
      if (achievements?.length) {
        await supabase.from('user_achievements').upsert(
          achievements.map((a) => ({ user_id: user.id, achievement_id: a.id, progreso: 0, desbloqueado: false })),
          { onConflict: 'user_id,achievement_id', ignoreDuplicates: true },
        );
      }

      router.push('/hoy');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-brand shadow-glow">
          <Activity className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Configura tu perfil</h1>
          <p className="text-sm text-muted">Necesitamos algunos datos para calcular tu metabolismo.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4 animate-fade-in">
        <div>
          <label className="label">Nombre</label>
          <input className="input" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Tu nombre" />
        </div>

        <div>
          <label className="label">Sexo biológico (para Mifflin-St Jeor)</label>
          <div className="grid grid-cols-2 gap-2">
            {(['masculino', 'femenino'] as const).map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => set('sexo_biologico', s)}
                className={
                  'btn ' + (form.sexo_biologico === s ? 'btn-primary' : 'btn-ghost')
                }
              >
                {s === 'masculino' ? 'Masculino' : 'Femenino'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Edad</label>
            <input type="number" className="input" value={form.edad} onChange={(e) => set('edad', +e.target.value)} />
          </div>
          <div>
            <label className="label">Altura (cm)</label>
            <input type="number" className="input" value={form.altura_cm} onChange={(e) => set('altura_cm', +e.target.value)} />
          </div>
          <div>
            <label className="label">Peso inicial (kg)</label>
            <input type="number" step="0.1" className="input" value={form.peso_inicial} onChange={(e) => set('peso_inicial', +e.target.value)} />
          </div>
          <div>
            <label className="label">Peso objetivo (kg)</label>
            <input type="number" step="0.1" className="input" value={form.objetivo_peso} onChange={(e) => set('objetivo_peso', +e.target.value)} />
          </div>
          <div className="col-span-2">
            <label className="label">Meta de pasos diarios</label>
            <input type="number" className="input" value={form.meta_pasos} onChange={(e) => set('meta_pasos', +e.target.value)} />
          </div>
        </div>

        {error && <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-red-300">{error}</p>}

        <button className="btn-primary btn-lg w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Comenzar mi plan
        </button>
        <p className="text-center text-xs text-muted">Podrás editar todos estos datos después en Configuración.</p>
      </form>
    </main>
  );
}
