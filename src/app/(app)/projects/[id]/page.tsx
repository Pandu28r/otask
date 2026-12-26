import { orNotFound } from '@/lib/page';
import { requireUser } from '@/lib/session';
import { getProject } from '@/services/projects';
import { cache } from 'react';
import { ProjectMenu } from './project-menu';

type Props = { params: Promise<{ id: string }> };

/** Cached per request: the title and the page ask for the same project. */
const loadProject = cache(async (id: string) => {
  const user = await requireUser();
  return { user, project: await orNotFound(getProject(user, id)) };
});

export async function generateMetadata({ params }: Props) {
  return { title: (await loadProject((await params).id)).project.name };
}

export default async function ProjectPage({ params }: Props) {
  const { user, project } = await loadProject((await params).id);

  return (
    <div className="flex items-start justify-between gap-4 sm:items-end">
      <div className="min-w-0 max-sm:self-center">
        <h1 className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] break-words lg:text-[28px]">{project.name}</h1>
        {project.description && <p className="mt-1 break-words whitespace-pre-line text-muted-foreground">{project.description}</p>}
      </div>
      {project.canManage && <ProjectMenu project={project} user={{ id: user.id, name: user.name }} />}
    </div>
  );
}
