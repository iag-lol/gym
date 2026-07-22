import { Home, UtensilsCrossed, Dumbbell, LineChart, LayoutGrid } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/hoy', label: 'Hoy', icon: Home },
  { href: '/alimentacion', label: 'Alimentación', icon: UtensilsCrossed },
  { href: '/ejercicios', label: 'Ejercicios', icon: Dumbbell },
  { href: '/progreso', label: 'Progreso', icon: LineChart },
  { href: '/mas', label: 'Más', icon: LayoutGrid },
];
