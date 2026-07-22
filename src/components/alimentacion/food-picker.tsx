'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { FoodItem } from '@/lib/supabase/database.types';
import { escalarMacros } from '@/lib/calc/keto';
import { Search, Check } from 'lucide-react';
import { fmtNum } from '@/lib/utils';

export interface PickedFood {
  food: FoodItem;
  cantidad: number;
  macros: { calorias: number; proteina: number; grasa: number; carbohidratos: number; fibra: number };
}

/** Busca en el catálogo (sistema + propios) y devuelve la selección con macros escalados. */
export function FoodPicker({ onPick }: { onPick: (p: PickedFood) => void }) {
  const supabase = createClient();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<FoodItem[]>([]);
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [cantidad, setCantidad] = useState('100');

  useEffect(() => {
    let active = true;
    (async () => {
      const query = supabase.from('food_items').select('*').order('nombre').limit(30);
      if (q.trim()) query.ilike('nombre', `%${q.trim()}%`);
      const { data } = await query;
      if (active) setItems((data as FoodItem[]) ?? []);
    })();
    return () => {
      active = false;
    };
  }, [q, supabase]);

  function confirm() {
    if (!selected) return;
    const base = {
      calorias: selected.calorias ?? 0,
      proteina: selected.proteina ?? 0,
      grasa: selected.grasa ?? 0,
      carbohidratos: selected.carbohidratos ?? 0,
      fibra: selected.fibra ?? 0,
    };
    const macros = escalarMacros(base, parseFloat(cantidad || '0'), selected.porcion_gramos ?? 100);
    onPick({ food: selected, cantidad: parseFloat(cantidad || '0'), macros });
    setSelected(null);
    setQ('');
  }

  if (selected) {
    const factor = (parseFloat(cantidad || '0')) / (selected.porcion_gramos ?? 100);
    return (
      <div className="space-y-3">
        <p className="text-sm font-semibold">{selected.nombre}</p>
        <div>
          <label className="label">Cantidad ({selected.porcion_desc?.includes('un') || selected.porcion_desc?.includes('taza') || selected.porcion_desc?.includes('lata') || selected.porcion_desc?.includes('cda') ? 'porciones ×' : 'gramos'})</label>
          <input className="input" type="number" value={cantidad} onChange={(e) => setCantidad(e.target.value)} autoFocus />
        </div>
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <MacroBox label="kcal" v={(selected.calorias ?? 0) * factor} />
          <MacroBox label="Prot" v={(selected.proteina ?? 0) * factor} />
          <MacroBox label="Grasa" v={(selected.grasa ?? 0) * factor} />
          <MacroBox label="Netos" v={Math.max(((selected.carbohidratos ?? 0) - (selected.fibra ?? 0)) * factor, 0)} />
        </div>
        <div className="flex gap-2">
          <button onClick={() => setSelected(null)} className="btn-ghost flex-1">Volver</button>
          <button onClick={confirm} className="btn-primary flex-1"><Check className="h-4 w-4" /> Agregar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input className="input pl-9" placeholder="Buscar alimento…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      </div>
      <div className="max-h-64 space-y-1 overflow-y-auto">
        {items.map((f) => (
          <button
            key={f.id}
            onClick={() => { setSelected(f); setCantidad(String(f.porcion_gramos ?? 100)); }}
            className="flex w-full items-center justify-between rounded-lg border border-white/[0.05] bg-ink-800/60 px-3 py-2 text-left hover:border-brand/30"
          >
            <div>
              <p className="text-sm font-medium">{f.nombre}</p>
              <p className="text-xs text-muted">{f.porcion_desc} · {fmtNum(f.calorias ?? 0)} kcal</p>
            </div>
            <span className="text-xs text-brand-400">{fmtNum(Math.max((f.carbohidratos ?? 0) - (f.fibra ?? 0), 0), 1)}g netos</span>
          </button>
        ))}
        {items.length === 0 && <p className="py-6 text-center text-sm text-muted">Sin resultados</p>}
      </div>
    </div>
  );
}

function MacroBox({ label, v }: { label: string; v: number }) {
  return (
    <div className="rounded-lg bg-ink-800/70 py-2">
      <p className="font-bold tabular-nums">{fmtNum(v, 0)}</p>
      <p className="text-muted">{label}</p>
    </div>
  );
}
