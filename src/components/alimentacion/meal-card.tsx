'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Meal } from '@/lib/supabase/database.types';
import { MEAL_TEMPLATES } from '@/lib/seed/plan';
import { Modal } from '@/components/ui/modal';
import { FoodPicker, type PickedFood } from './food-picker';
import { clasificarKeto } from '@/lib/calc/keto';
import { fmtNum } from '@/lib/utils';
import {
  Check, X, ChevronDown, Plus, Star, RotateCcw, Utensils, Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function MealCard({ meal }: { meal: Meal }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const template = MEAL_TEMPLATES.find((t) => t.tipo === meal.tipo);
  const keto = clasificarKeto(meal.carbohidratos_netos ?? 0);
  const consumida = meal.estado === 'consumida';
  const omitida = meal.estado === 'omitida';

  async function setEstado(estado: 'consumida' | 'omitida' | 'pendiente') {
    setBusy(true);
    await supabase
      .from('meals')
      .update({ estado, hora_real: estado === 'consumida' ? new Date().toTimeString().slice(0, 5) : null })
      .eq('id', meal.id);
    router.refresh();
    setBusy(false);
  }

  async function toggleFav() {
    await supabase.from('meals').update({ favorito: !meal.favorito }).eq('id', meal.id);
    router.refresh();
  }

  async function addIngredient(p: PickedFood) {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const user_id = userData.user!.id;
    await supabase.from('meal_entries').insert({
      user_id, meal_id: meal.id, food_item_id: p.food.id, nombre_snapshot: p.food.nombre,
      cantidad: p.cantidad, unidad: 'g',
      calorias_calculadas: p.macros.calorias, proteina_calculada: p.macros.proteina,
      grasa_calculada: p.macros.grasa, carbohidratos_calculados: p.macros.carbohidratos, fibra_calculada: p.macros.fibra,
    });
    await supabase.from('meals').update({
      calorias: (meal.calorias ?? 0) + p.macros.calorias,
      proteina: (meal.proteina ?? 0) + p.macros.proteina,
      grasa: (meal.grasa ?? 0) + p.macros.grasa,
      carbohidratos: (meal.carbohidratos ?? 0) + p.macros.carbohidratos,
      fibra: (meal.fibra ?? 0) + p.macros.fibra,
      carbohidratos_netos: Math.max((meal.carbohidratos ?? 0) + p.macros.carbohidratos - ((meal.fibra ?? 0) + p.macros.fibra), 0),
    }).eq('id', meal.id);
    setPickerOpen(false);
    router.refresh();
    setBusy(false);
  }

  return (
    <div className={cn('card', consumida && 'border-brand/30', omitida && 'opacity-60')}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-brand">
          <Utensils className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold">{meal.nombre}</h3>
            <button onClick={toggleFav} aria-label="Favorito">
              <Star className={cn('h-4 w-4', meal.favorito ? 'fill-warn text-warn' : 'text-muted')} />
            </button>
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted">
            <Clock className="h-3 w-3" /> {meal.hora_planificada?.slice(0, 5)}
            {consumida && <span className="text-brand-400">· consumida</span>}
            {omitida && <span>· omitida</span>}
          </div>
        </div>
        <span className="chip" style={{ background: keto.color + '22', color: keto.color }}>
          {fmtNum(meal.carbohidratos_netos ?? 0, 1)}g netos
        </span>
      </div>

      {/* Macros */}
      <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
        <Macro label="kcal" v={meal.calorias ?? 0} />
        <Macro label="Prot" v={meal.proteina ?? 0} unit="g" />
        <Macro label="Grasa" v={meal.grasa ?? 0} unit="g" />
        <Macro label="Carbs" v={meal.carbohidratos ?? 0} unit="g" />
      </div>

      {/* Acciones */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {meal.estado === 'pendiente' ? (
          <>
            <button disabled={busy} onClick={() => setEstado('consumida')} className="btn-primary flex-1">
              <Check className="h-4 w-4" /> Consumir
            </button>
            <button disabled={busy} onClick={() => setEstado('omitida')} className="btn-ghost">
              <X className="h-4 w-4" /> Omitir
            </button>
          </>
        ) : (
          <button disabled={busy} onClick={() => setEstado('pendiente')} className="btn-ghost flex-1">
            <RotateCcw className="h-4 w-4" /> Reabrir
          </button>
        )}
        <button onClick={() => setPickerOpen(true)} className="btn-ghost" aria-label="Agregar ingrediente">
          <Plus className="h-4 w-4" />
        </button>
        {template && (
          <button onClick={() => setOpen((o) => !o)} className="btn-ghost" aria-label="Ver preparación">
            <ChevronDown className={cn('h-4 w-4 transition', open && 'rotate-180')} />
          </button>
        )}
      </div>

      {/* Preparación paso a paso */}
      {open && template && (
        <div className="mt-3 space-y-2 rounded-xl bg-ink-800/60 p-3 animate-fade-in">
          <p className="text-xs font-semibold text-muted">Preparación</p>
          <ol className="space-y-1.5">
            {template.pasos.map((p, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-300">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[0.65rem] font-bold text-brand">{i + 1}</span>
                {p}
              </li>
            ))}
          </ol>
          <p className="pt-1 text-xs font-semibold text-muted">Ingredientes</p>
          <ul className="flex flex-wrap gap-1.5">
            {template.ingredientes.map((ing, i) => (
              <li key={i} className="chip bg-white/[0.05] text-slate-300">{ing.nombre}{ing.nota ? ` · ${ing.nota}` : ''}</li>
            ))}
          </ul>
        </div>
      )}

      <Modal open={pickerOpen} onClose={() => setPickerOpen(false)} title="Agregar ingrediente">
        <FoodPicker onPick={addIngredient} />
      </Modal>
    </div>
  );
}

function Macro({ label, v, unit }: { label: string; v: number; unit?: string }) {
  return (
    <div className="rounded-lg bg-ink-800/70 py-2">
      <p className="font-bold tabular-nums">{fmtNum(v, 0)}{unit && <span className="text-[0.6rem] text-muted">{unit}</span>}</p>
      <p className="text-[0.65rem] text-muted">{label}</p>
    </div>
  );
}
