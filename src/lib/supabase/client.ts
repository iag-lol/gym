'use client';

import { createBrowserClient } from '@supabase/ssr';

/**
 * Cliente de Supabase para componentes del lado del navegador.
 * Usa las variables públicas NEXT_PUBLIC_*.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    // Durante el build/prerender sin variables aún configuradas usamos un
    // marcador válido para no romper la generación. En ejecución real debes
    // definir NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.
    if (typeof window !== 'undefined') {
      console.warn(
        '[KetoFit] Faltan NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. Configúralas en .env.local.',
      );
    }
    return createBrowserClient(
      url || 'https://placeholder.supabase.co',
      key || 'placeholder-anon-key',
    );
  }

  return createBrowserClient(url, key);
}
