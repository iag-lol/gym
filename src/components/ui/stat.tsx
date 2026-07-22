import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

export function StatTile({
  label,
  value,
  sub,
  icon: Icon,
  tone = 'default',
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: LucideIcon;
  tone?: 'default' | 'good' | 'warn' | 'danger';
}) {
  const toneCls = {
    default: 'text-slate-100',
    good: 'text-brand-400',
    warn: 'text-warn',
    danger: 'text-red-400',
  }[tone];

  return (
    <div className="stat-tile">
      <div className="flex items-center gap-1.5 text-[0.7rem] text-muted">
        {Icon && <Icon className="h-3.5 w-3.5" />}
        <span className="truncate">{label}</span>
      </div>
      <div className={cn('mt-1 text-xl font-bold tabular-nums leading-tight', toneCls)}>{value}</div>
      {sub && <div className="mt-0.5 text-[0.7rem] text-muted">{sub}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
