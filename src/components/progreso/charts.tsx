'use client';

import { useMemo, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Area, AreaChart,
} from 'recharts';

export interface ChartPoint {
  fecha: string;
  peso?: number | null;
  deficit?: number | null;
  deficitAcum?: number | null;
  netos?: number | null;
  proteina?: number | null;
  pasos?: number | null;
  calorias?: number | null;
  cumplimiento?: number | null;
  cintura?: number | null;
}

type MetricKey = keyof Omit<ChartPoint, 'fecha'>;

const METRICS: { key: MetricKey; label: string; color: string; area?: boolean }[] = [
  { key: 'peso', label: 'Peso', color: '#22d39a' },
  { key: 'deficit', label: 'Déficit diario', color: '#2dd4bf' },
  { key: 'deficitAcum', label: 'Déficit acumulado', color: '#a3e635', area: true },
  { key: 'calorias', label: 'Calorías', color: '#f59e0b' },
  { key: 'netos', label: 'Carbos netos', color: '#eab308' },
  { key: 'proteina', label: 'Proteína', color: '#38bdf8' },
  { key: 'pasos', label: 'Pasos', color: '#818cf8' },
  { key: 'cumplimiento', label: 'Cumplimiento', color: '#22d39a' },
  { key: 'cintura', label: 'Cintura', color: '#fb7185' },
];

const PERIODS: { key: string; label: string; days: number }[] = [
  { key: '7', label: '7 días', days: 7 },
  { key: '30', label: '30 días', days: 30 },
  { key: '84', label: '12 sem', days: 84 },
  { key: '180', label: '6 meses', days: 180 },
  { key: 'all', label: 'Todo', days: 100000 },
];

export function ProgressCharts({ points }: { points: ChartPoint[] }) {
  const [metric, setMetric] = useState<MetricKey>('peso');
  const [period, setPeriod] = useState('84');

  const active = METRICS.find((m) => m.key === metric)!;

  const data = useMemo(() => {
    const days = PERIODS.find((p) => p.key === period)!.days;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return points
      .filter((p) => new Date(p.fecha) >= cutoff)
      .map((p) => ({ fecha: p.fecha.slice(5), value: p[metric] ?? null }))
      .filter((p) => p.value != null);
  }, [points, metric, period]);

  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetric(m.key)}
            className={'chip transition ' + (metric === m.key ? 'text-ink-950' : 'bg-white/[0.05] text-slate-300')}
            style={metric === m.key ? { background: m.color } : undefined}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="mb-3 flex gap-1">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={'flex-1 rounded-lg py-1.5 text-xs font-medium transition ' + (period === p.key ? 'bg-brand/15 text-brand' : 'text-muted hover:bg-white/[0.05]')}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="h-64">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted">Sin datos en este período</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {active.area ? (
              <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={active.color} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={active.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="fecha" tick={{ fill: '#8a94a6', fontSize: 11 }} minTickGap={20} />
                <YAxis tick={{ fill: '#8a94a6', fontSize: 11 }} width={45} />
                <Tooltip contentStyle={TOOLTIP} />
                <Area type="monotone" dataKey="value" stroke={active.color} strokeWidth={2} fill="url(#grad)" />
              </AreaChart>
            ) : (
              <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="fecha" tick={{ fill: '#8a94a6', fontSize: 11 }} minTickGap={20} />
                <YAxis tick={{ fill: '#8a94a6', fontSize: 11 }} width={45} domain={['auto', 'auto']} />
                <Tooltip contentStyle={TOOLTIP} />
                <Line type="monotone" dataKey="value" stroke={active.color} strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 4 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

const TOOLTIP = {
  background: '#10141b',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '0.75rem',
  color: '#e2e8f0',
  fontSize: '12px',
};
