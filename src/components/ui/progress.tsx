import { cn } from '@/lib/utils';
import { clamp } from '@/lib/utils';

export function ProgressBar({
  value,
  max = 100,
  color = '#22d39a',
  height = 8,
  showTrack = true,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: number;
  showTrack?: boolean;
}) {
  const pct = clamp((value / (max || 1)) * 100, 0, 100);
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full', showTrack && 'bg-white/[0.07]')}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function Ring({
  value,
  max = 100,
  size = 96,
  stroke = 9,
  color = '#22d39a',
  label,
  sublabel,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: React.ReactNode;
  sublabel?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = clamp((value / (max || 1)) * 100, 0, 100);
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label && <span className="text-lg font-bold tabular-nums leading-none">{label}</span>}
        {sublabel && <span className="mt-0.5 text-[0.62rem] text-muted">{sublabel}</span>}
      </div>
    </div>
  );
}
