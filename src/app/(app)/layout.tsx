import { redirect } from 'next/navigation';
import { getSession } from '@/lib/data/profile';
import { Sidebar } from '@/components/nav/sidebar';
import { BottomNav } from '@/components/nav/bottom-nav';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!session.profile || !session.profile.onboarding_completo) redirect('/bienvenida');

  const appName = session.profile.app_nombre || process.env.NEXT_PUBLIC_APP_NAME || 'KetoFit Control';

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl">
      <Sidebar appName={appName} userEmail={session.email} />
      <main className="safe-bottom w-full flex-1 px-4 py-5 md:px-8 md:py-8">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}
