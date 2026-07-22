'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Modal } from '@/components/ui/modal';
import { FoodPicker, type PickedFood } from './food-picker';
import { Plus } from 'lucide-react';

export function AddConsumo({ fecha }: { fecha: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  async function add(p: PickedFood) {
    const { data: userData } = await supabase.auth.getUser();
    const user_id = userData.user!.id;
    const { data: meal } = await supabase.from('meals').insert({
      user_id, fecha, tipo: 'extra', nombre: p.food.nombre, estado: 'consumida',
      hora_real: new Date().toTimeString().slice(0, 5),
      calorias: p.macros.calorias, proteina: p.macros.proteina, grasa: p.macros.grasa,
      carbohidratos: p.macros.carbohidratos, fibra: p.macros.fibra,
      carbohidratos_netos: Math.max(p.macros.carbohidratos - p.macros.fibra, 0),
    }).select('id').single();
    if (meal) {
      await supabase.from('meal_entries').insert({
        user_id, meal_id: meal.id, food_item_id: p.food.id, nombre_snapshot: p.food.nombre,
        cantidad: p.cantidad, unidad: 'g',
        calorias_calculadas: p.macros.calorias, proteina_calculada: p.macros.proteina,
        grasa_calculada: p.macros.grasa, carbohidratos_calculados: p.macros.carbohidratos, fibra_calculada: p.macros.fibra,
      });
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <Plus className="h-4 w-4" /> Agregar consumo
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Agregar consumo">
        <FoodPicker onPick={add} />
      </Modal>
    </>
  );
}
