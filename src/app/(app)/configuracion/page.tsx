import { getSession } from '@/lib/data/profile';
import { BackHeader } from '@/components/ui/back-header';
import { ProfileForm } from '@/components/config/profile-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Configuración' };

export default async function ConfiguracionPage() {
  const session = await getSession();
  return (
    <div className="animate-fade-in">
      <BackHeader title="Configuración" subtitle="Todos los datos son editables" />
      <ProfileForm profile={session!.profile!} />
    </div>
  );
}
