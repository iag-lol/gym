import { AuthForm } from '@/components/auth/auth-form';

export const metadata = { title: 'Recuperar contraseña' };

export default function RecuperarPage() {
  return <AuthForm mode="recuperar" />;
}
