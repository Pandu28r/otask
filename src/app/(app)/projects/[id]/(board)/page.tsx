import { Icon } from '@/components/icon';
import { PageMessage } from '@/components/page-message';
import { Button } from '@/components/ui/button';
import { todayWib } from '@/lib/dates';
import { orNotFound } from '@/lib/page';
import { requireUser } from '@/lib/session';
import { taskFilterSchema } from '@/schemas/task';
import { getProject } from '@/services/projects';
import { listTasks } from '@/services/tasks';
import Link from 'next/link';
import { cache } from 'react';
import { Board } from './board';
import { CreateTask } from './create-task';
import { ProjectMenu } from './project-menu';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Cached per request: the title and the page ask for the same project. */
const loadProject = cache(async (id: string) => {
  const user = await requireUser();
  return { user, project: await orNotFound(getProject(user, id)) };
});

export async function generateMetadata({ params }: Props) {
  return { title: (await loadProject((await params).id)).project.name };
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const { user, project } = await loadProject((await params).id);
  const tasks = await orNotFound(listTasks(user, project.id));

  const asked = taskFilterSchema.safeParse(await searchParams).data ?? {};
  const isMember = project.members.some((member) => member.id === asked.assigneeId);
  const me = { id: user.id, name: user.name };
  const today = todayWib();
  const form = { projectId: project.id, members: project.members, userId: user.id, today };

  return (
    <div className="flex flex-col gap-4 max-sm:pb-20 sm:gap-6">
      <div className={`flex items-start justify-between gap-4 ${project.description ? 'sm:items-end' : 'sm:items-center'}`}>
        <div className="min-w-0 max-sm:self-center">
          <h1 className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] break-words lg:text-[28px]">{project.name}</h1>
          {project.description && <p className="mt-1 break-words whitespace-pre-line text-muted-foreground max-sm:line-clamp-2">{project.description}</p>}
        </div>
        <div className="flex shrink-0 gap-2.5">
          {/* On phones the ⋮ menu has this link, so only people without that menu see the button */}
          <Button asChild variant="outline" className={project.canManage ? 'max-sm:hidden' : 'max-sm:w-11 max-sm:px-0'}><Link href={`/projects/${project.id}/members`}><Icon name="members" /><span className="max-sm:sr-only">{project.members.length} anggota</span></Link></Button>
          {tasks.length > 0 && (
            <div className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:border-t max-sm:bg-surface max-sm:px-3 max-sm:pt-2.5 max-sm:pb-3.5">
              <CreateTask {...form} className="max-sm:min-h-12 max-sm:w-full max-sm:text-base" />
            </div>
          )}
          {project.canManage && <ProjectMenu project={project} user={me} />}
        </div>
      </div>
      {tasks.length > 0 ? (
        <Board projectId={project.id} tasks={tasks} members={project.members} user={me} today={today} initialFilter={{ ...asked, assigneeId: isMember ? asked.assigneeId : undefined }} />
      ) : (
        <PageMessage heading="h2" image="empty-tasks" title="Belum ada task di project ini" text="Buat task pertama dan tentukan siapa yang mengerjakan.">
          <CreateTask {...form} />
        </PageMessage>
      )}
    </div>
  );
}
