import { PageMessage } from '@/components/page-message';
import { requireUser } from '@/lib/session';
import { listProjects } from '@/services/projects';
import { CreateProject } from './create-project';
import { ProjectCard } from './project-card';

export const metadata = { title: 'Semua project' };

export default async function DashboardPage() {
  const user = await requireUser();
  const projects = await listProjects(user);
  const title = <h1 className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] lg:text-[28px]">Semua project</h1>;

  if (projects.length === 0) {
    return (
      <>
        {title}
        <PageMessage heading="h2" image="empty-projects" title="Belum ada project" text={user.role === 'ADMIN' ? 'Buat project pertama.' : <>Buat project pertama, atau minta owner project menambahkan emailmu, <strong className="text-foreground">{user.email}</strong>.</>}>
          <CreateProject userName={user.name} className="min-h-12 px-5.5 text-base" />
        </PageMessage>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-3.5 max-sm:pb-20 sm:gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          {title}
          {user.role === 'ADMIN' && <p className="mt-0.5 text-muted-foreground sm:mt-1">Kamu Admin, jadi semua project tampil.</p>}
        </div>
        {/* On phones: a bar at the bottom of the screen, in thumb reach */}
        <div className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:border-t max-sm:bg-surface max-sm:px-3 max-sm:pt-2.5 max-sm:pb-3.5">
          <CreateProject userName={user.name} className="max-sm:min-h-12 max-sm:w-full max-sm:text-base" />
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {projects.map((project) => <ProjectCard key={project.id} project={project} userId={user.id} />)}
      </ul>
    </div>
  );
}
