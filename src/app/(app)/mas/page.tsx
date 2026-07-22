import Link from 'next/link';
import { getSession } from '@/lib/data/profile';
import { SignOutButton } from '@/components/mas/sign-out';
import {
  Timer, Footprints, Trophy, Target, ShoppingCart, History, Settings, Bell, ChevronRight, Leaf,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const LINKS = [
  { href: '/ayuno', label: 'Ayuno', desc: 'Historial, rachas y promedio', icon: Timer },
  { href: '/pasos', label: 'Pasos', desc: 'Registro y estadísticas', icon: Footprints },
  { href: '/logros', label: 'Logros y medallas', desc: 'Tu progreso motivacional', icon: Trophy },
  { href: '/metas', label: 'Metas', desc: 'Objetivos y proyección', icon: Target },
  { href: '/compras', label: 'Lista de compras', desc: 'Productos y precios', icon: ShoppingCart },
  { href: '/historial', label: 'Historial', desc: 'Todos tus registros por día', icon: History },
  { href: '/notificaciones', label: 'Notificaciones', desc: 'Recordatorios del día', icon: Bell },
  { href: '/configuracion', label: 'Configuración', desc: 'Perfil, metas y cálculo', icon: Settings },
];

export default async function MasPage() {
  const session = await getSession();
  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Más</h1>
        <p className="mt-0.5 text-sm text-muted">{session?.email}</p>
      </div>

      <div className="space-y-2">
        {LINKS.map((l) => {
          const Icon = l.icon;
          return (
            <Link key={l.href} href={l.href} className="card-flat flex items-center gap-3 p-3.5 transition hover:border-brand/30">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{l.label}</p>
                <p className="text-xs text-muted">{l.desc}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted" />
            </Link>
          );
        })}
      </div>

      <div className="card flex items-center gap-3">
        <Leaf className="h-5 w-5 text-brand" />
        <p className="text-xs text-muted">
          {process.env.NEXT_PUBLIC_APP_NAME || 'KetoFit Control'} · Plan de 12 semanas orientado a pérdida de grasa en turno nocturno.
        </p>
      </div>

      <div className="md:hidden">
        <SignOutButton />
      </div>
    </div>
  );
}
