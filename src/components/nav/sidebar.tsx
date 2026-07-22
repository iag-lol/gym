'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { NAV_ITEMS } from './nav-config';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Activity, LogOut, Settings } from 'lucide-react';

export function Sidebar({ appName, userEmail }: { appName: string; userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/[0.06] bg-ink-900/60 p-4 md:flex">
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
          <Activity className="h-5 w-5" />
        </div>
        <span className="font-bold tracking-tight">{appName}</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                active ? 'bg-brand/15 text-brand' : 'text-slate-300 hover:bg-white/[0.05]',
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/configuracion"
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
            pathname.startsWith('/configuracion') ? 'bg-brand/15 text-brand' : 'text-slate-300 hover:bg-white/[0.05]',
          )}
        >
          <Settings className="h-5 w-5" />
          Configuración
        </Link>
      </nav>

      <div className="mt-4 border-t border-white/[0.06] pt-4">
        <p className="truncate px-2 text-xs text-muted">{userEmail}</p>
        <button onClick={signOut} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 hover:bg-white/[0.05]">
          <LogOut className="h-5 w-5" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
