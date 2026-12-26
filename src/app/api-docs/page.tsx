import { BackLink } from '@/components/back-link';
import { requireUser } from '@/lib/session';
import { Swagger } from './swagger';

export const metadata = { title: 'Dokumentasi API' };

export default async function ApiDocsPage() {
  await requireUser();
  return (
    <>
      <header className="grid min-h-14 content-center border-b bg-surface px-3 lg:min-h-16 lg:px-8">
        <BackLink href="/dashboard">Semua project</BackLink>
      </header>
      <main className="bg-surface pb-16"><Swagger /></main>
    </>
  );
}
