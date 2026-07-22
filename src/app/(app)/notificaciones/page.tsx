import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/data/profile';
import type { NotificationSetting } from '@/lib/supabase/database.types';
import { BackHeader } from '@/components/ui/back-header';
import { NotifSettings } from '@/components/notificaciones/notif-settings';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Notificaciones' };

export default async function NotificacionesPage() {
  const session = await getSession();
  const supabase = createClient();
  const { data } = await supabase.from('notification_settings').select('*').eq('user_id', session!.userId).order('hora');
  const items = (data ?? []) as NotificationSetting[];

  return (
    <div className="animate-fade-in">
      <BackHeader title="Notificaciones" subtitle="Recordatorios de tu jornada" />
      <NotifSettings initial={items} />
    </div>
  );
}
