import { AuthForm } from '@/components/auth/auth-form';

export const metadata = { title: 'Crear cuenta' };

export default function RegistroPage() {
  return <AuthForm mode="registro" />;
}
