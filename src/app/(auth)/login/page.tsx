import { googleEnabled } from '@/lib/auth';
import { AuthForm } from '../auth-form';

export const metadata = { title: 'Masuk' };

/** Google sends people back here with ?error= when it did not work. */
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const { error } = await searchParams;
  return <AuthForm mode="login" google={googleEnabled} googleError={typeof error === 'string' ? error : undefined} />;
}
