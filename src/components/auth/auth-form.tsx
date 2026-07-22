'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Activity, Loader2 } from 'lucide-react';

type Mode = 'login' | 'registro' | 'recuperar';

const COPY: Record<Mode, { title: string; cta: string; sub: string }> = {
  login: { title: 'Iniciar sesión', cta: 'Entrar', sub: 'Bienvenido de vuelta' },
  registro: { title: 'Crear cuenta', cta: 'Registrarme', sub: 'Empieza tu plan de 12 semanas' },
  recuperar: { title: 'Recuperar contraseña', cta: 'Enviar enlace', sub: 'Te enviaremos un correo' },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const copy = COPY[mode];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/hoy');
        router.refresh();
      } else if (mode === 'registro') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setOk('Cuenta creada. Si la confirmación por correo está activada, revisa tu email. Si no, ya puedes iniciar sesión.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/actualizar-clave`,
        });
        if (error) throw error;
        setOk('Si el correo existe, recibirás un enlace para restablecer tu contraseña.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm animate-fade-in">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/15 text-brand shadow-glow">
          <Activity className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{process.env.NEXT_PUBLIC_APP_NAME || 'KetoFit Control'}</h1>
        <p className="mt-1 text-sm text-muted">{copy.sub}</p>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4">
        <h2 className="section-title">{copy.title}</h2>

        <div>
          <label className="label" htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tucorreo@ejemplo.com"
          />
        </div>

        {mode !== 'recuperar' && (
          <div>
            <label className="label" htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
            />
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-red-300">{error}</p>
        )}
        {ok && (
          <p className="rounded-lg border border-brand/30 bg-brand/10 px-3 py-2 text-sm text-brand-400">{ok}</p>
        )}

        <button type="submit" className="btn-primary btn-lg w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {copy.cta}
        </button>

        <div className="flex items-center justify-between pt-1 text-xs text-muted">
          {mode === 'login' ? (
            <>
              <Link href="/recuperar" className="hover:text-slate-200">¿Olvidaste tu contraseña?</Link>
              <Link href="/registro" className="font-medium text-brand-400 hover:text-brand">Crear cuenta</Link>
            </>
          ) : (
            <Link href="/login" className="font-medium text-brand-400 hover:text-brand">Volver a iniciar sesión</Link>
          )}
        </div>
      </form>
    </div>
  );
}
