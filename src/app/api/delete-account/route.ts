import { NextResponse } from 'next/server';
import { createClient as createServer } from '@/lib/supabase/server';
import { createClient as createAdmin } from '@supabase/supabase-js';

/**
 * Elimina de forma segura la cuenta del usuario autenticado.
 * Requiere SUPABASE_SERVICE_ROLE_KEY en el servidor (nunca en el cliente).
 * El borrado en cascada de los datos ocurre por las FK (on delete cascade).
 */
export async function POST() {
  const supabase = createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!serviceKey || !url) {
    return NextResponse.json(
      { error: 'Eliminación no configurada: falta SUPABASE_SERVICE_ROLE_KEY en el servidor.' },
      { status: 501 },
    );
  }

  const admin = createAdmin(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
