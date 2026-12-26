import { googleEnabled } from '@/lib/auth';
import { AuthForm } from '../auth-form';

export const metadata = { title: 'Daftar' };

export default function Page() {
  return <AuthForm mode="register" google={googleEnabled} />;
}
