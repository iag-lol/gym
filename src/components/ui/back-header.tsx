import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export function BackHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <Link href="/mas" className="rounded-lg border border-white/[0.06] bg-ink-800/70 p-2 text-slate-300 hover:text-brand">
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <div className="flex-1">
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
