import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/supabase/database.types';

export interface SessionData {
  userId: string;
  email: string;
  profile: Profile | null;
}

/** Obtiene el usuario autenticado y su perfil (o null si no existe). */
export async function getSession(): Promise<SessionData | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  return { userId: user.id, email: user.email ?? '', profile: (profile as Profile) ?? null };
}
