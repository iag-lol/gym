'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { ShoppingItem } from '@/lib/supabase/database.types';
import { Modal } from '@/components/ui/modal';
import { StatTile } from '@/components/ui/stat';
import { Plus, Check, Trash2, Tag, Home, Loader2 } from 'lucide-react';
import { cn, fmtNum } from '@/lib/utils';

function n(x: unknown): number {
  const v = typeof x === 'string' ? parseFloat(x) : (x as number);
  return Number.isFinite(v) ? v : 0;
}

export function ShoppingList({ items }: { items: ShoppingItem[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<ShoppingItem | null>(null);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [cantidad, setCantidad] = useState('1');
  const [marca, setMarca] = useState('');

  const costoSemanal = items.reduce((s, i) => s + n(i.precio), 0);
  const porComprar = items.filter((i) => !i.comprado && !i.en_stock).length;

  async function toggle(item: ShoppingItem, field: 'comprado' | 'en_stock') {
    await supabase.from('shopping_items').update({ [field]: !item[field] }).eq('id', item.id);
    router.refresh();
  }

  async function del(id: string) {
    await supabase.from('shopping_items').delete().eq('id', id);
    router.refresh();
  }

  function openEdit(item: ShoppingItem | null) {
    setEdit(item);
    setNombre(item?.nombre ?? '');
    setPrecio(item?.precio?.toString() ?? '');
    setCantidad(item?.cantidad?.toString() ?? '1');
    setMarca(item?.marca ?? '');
    setOpen(true);
  }

  async function save() {
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const row = {
      nombre, precio: precio ? parseFloat(precio) : null, cantidad: parseFloat(cantidad || '1'),
      marca: marca || null,
    };
    if (edit) {
      await supabase.from('shopping_items').update(row).eq('id', edit.id);
    } else {
      await supabase.from('shopping_items').insert({ user_id: userData.user!.id, ...row });
    }
    setOpen(false);
    router.refresh();
    setBusy(false);
  }

  return (
    <>
      <div className="mb-4 grid grid-cols-3 gap-2">
        <StatTile label="Costo semanal" value={`$${fmtNum(costoSemanal)}`} />
        <StatTile label="Costo mensual" value={`$${fmtNum(costoSemanal * 4)}`} />
        <StatTile label="Por comprar" value={fmtNum(porComprar)} />
      </div>

      <button onClick={() => openEdit(null)} className="btn-primary mb-3 w-full"><Plus className="h-4 w-4" /> Agregar producto</button>

      <div className="space-y-2">
        {items.map((i) => (
          <div key={i.id} className={cn('card-flat flex items-center gap-3 p-3', i.comprado && 'opacity-60')}>
            <button onClick={() => toggle(i, 'comprado')} className={cn('flex h-8 w-8 items-center justify-center rounded-lg', i.comprado ? 'bg-brand/20 text-brand' : 'bg-white/[0.05] text-muted')}>
              <Check className="h-4 w-4" />
            </button>
            <button onClick={() => openEdit(i)} className="min-w-0 flex-1 text-left">
              <p className={cn('truncate text-sm font-semibold', i.comprado && 'line-through')}>{i.nombre}</p>
              <p className="text-xs text-muted">
                {fmtNum(n(i.cantidad), 0)} {i.unidad}{i.marca ? ` · ${i.marca}` : ''}{i.precio ? ` · $${fmtNum(n(i.precio))}` : ''}
              </p>
            </button>
            <button onClick={() => toggle(i, 'en_stock')} className={cn('rounded-lg p-2', i.en_stock ? 'text-brand' : 'text-muted hover:bg-white/[0.06]')} title="En stock en casa">
              <Home className="h-4 w-4" />
            </button>
            <button onClick={() => del(i.id)} className="rounded-lg p-2 text-muted hover:bg-danger/15 hover:text-red-300">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={edit ? 'Editar producto' : 'Nuevo producto'}>
        <label className="label">Nombre</label>
        <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Pechuga de pollo" autoFocus />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div><label className="label">Cantidad</label><input className="input" type="number" step="0.1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} /></div>
          <div><label className="label flex items-center gap-1"><Tag className="h-3 w-3" /> Precio ($)</label><input className="input" type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} /></div>
        </div>
        <label className="label mt-3">Marca</label>
        <input className="input" value={marca} onChange={(e) => setMarca(e.target.value)} placeholder="Opcional" />
        <button disabled={busy || !nombre} onClick={save} className="btn-primary btn-lg mt-4 w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button>
      </Modal>
    </>
  );
}
