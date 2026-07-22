import { redirect } from 'next/navigation';

// El middleware decide login vs app. Redirigimos a la pantalla principal.
export default function RootPage() {
  redirect('/hoy');
}
