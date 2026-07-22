'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { NotificationSetting } from '@/lib/supabase/database.types';
import { Bell, BellOff, BellRing } from 'lucide-react';

export function NotifSettings({ initial }: { initial: NotificationSetting[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [items, setItems] = useState(initial);
  const [perm, setPerm] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof Notification !== 'undefined') setPerm(Notification.permission);
  }, []);

  async function requestPerm() {
    if (typeof Notification === 'undefined') return;
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === 'granted') new Notification('KetoFit Control', { body: 'Notificaciones activadas correctamente.' });
  }

  async function toggle(item: NotificationSetting) {
    const next = !item.activo;
    setItems((s) => s.map((x) => (x.id === item.id ? { ...x, activo: next } : x)));
    await supabase.from('notification_settings').update({ activo: next }).eq('id', item.id);
    router.refresh();
  }

  async function setHora(item: NotificationSetting, hora: string) {
    setItems((s) => s.map((x) => (x.id === item.id ? { ...x, hora } : x)));
    await supabase.from('notification_settings').update({ hora }).eq('id', item.id);
  }

  return (
    <div>
      <div className="card mb-4 flex items-center gap-3">
        <div className={'flex h-10 w-10 items-center justify-center rounded-xl ' + (perm === 'granted' ? 'bg-brand/15 text-brand' : 'bg-white/[0.05] text-muted')}>
          {perm === 'granted' ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">Permiso de notificaciones</p>
          <p className="text-xs text-muted">{perm === 'granted' ? 'Activado en este dispositivo' : 'Requerido para recordatorios locales'}</p>
        </div>
        {perm !== 'granted' && <button onClick={requestPerm} className="btn-primary text-xs">Activar</button>}
      </div>

      <p className="mb-3 text-xs text-muted">
        Los recordatorios locales se muestran mientras la PWA está instalada. La arquitectura queda lista para notificaciones push (Web Push / FCM).
      </p>

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="card-flat flex items-center gap-3 p-3">
            <button onClick={() => toggle(item)} className={item.activo ? 'text-brand' : 'text-muted'}>
              {item.activo ? <BellRing className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            </button>
            <div className="flex-1">
              <p className={'text-sm font-medium ' + (!item.activo ? 'text-muted' : '')}>{item.etiqueta ?? item.clave}</p>
            </div>
            <input
              type="time"
              value={(item.hora ?? '').slice(0, 5)}
              onChange={(e) => setHora(item, e.target.value)}
              className="input w-28 px-2 py-1.5 text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
