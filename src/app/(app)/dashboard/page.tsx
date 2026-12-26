import { requireUser } from '@/lib/session';

export const metadata = { title: 'Semua project' };

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.01em] lg:text-[28px]">Semua project</h1>
      {user.role === 'ADMIN' && <p className="text-muted-foreground">Kamu Admin, jadi semua project tampil.</p>}
    </div>
  );
}
