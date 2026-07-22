'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { KeyRound, Loader2 } from 'lucide-react';

export default function ActualizarClavePage() {
  const router = useRouter();
  const supabase = createClient();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setOk(true);
    setTimeout(() => router.push('/hoy'), 1200);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <form onSubmit={onSubmit} className="card w-full max-w-sm space-y-4 animate-fade-in">
        <div className="flex items-center gap-2 text-brand">
          <KeyRound className="h-5 w-5" />
          <h1 className="section-title">Nueva contraseña</h1>
        </div>
        <input
          type="password"
          minLength={6}
          required
          className="input"
          placeholder="Nueva contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-red-300">{error}</p>}
        {ok && <p className="text-sm text-brand-400">Contraseña actualizada. Redirigiendo…</p>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Guardar
        </button>
      </form>
    </main>
  );
}
