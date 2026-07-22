import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import type { ShoppingItem } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { ShoppingList } from '@/components/compras/shopping-list';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Lista de compras' };

export default async function ComprasPage() {
  const session = await getSession();
  const supabase = createClient();
  const { data } = await supabase.from('shopping_items').select('*').eq('user_id', session!.userId).order('categoria').order('nombre');
  const items = (data ?? []) as ShoppingItem[];

  return (
    <div className="animate-fade-in">
      <BackHeader title="Lista de compras" subtitle="Orientada a Lider Express · precios manuales" />
      <ShoppingList items={items} />
    </div>
  );
}
