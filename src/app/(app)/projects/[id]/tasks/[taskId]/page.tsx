import { BackLink } from '@/components/back-link';
import { todayWib } from '@/lib/dates';
import { orNotFound } from '@/lib/page';
import { requireUser } from '@/lib/session';
import { getProject } from '@/services/projects';
import { getTask } from '@/services/tasks';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { TaskDetailView } from './task-detail';

type Props = { params: Promise<{ id: string; taskId: string }> };

/** Cached per request: the title and the page ask for the same task. */
const loadTask = cache(async (projectId: string, taskId: string) => {
  const user = await requireUser();
  const [task, project] = await Promise.all([orNotFound(getTask(user, taskId)), orNotFound(getProject(user, projectId))]);
  if (task.project.id !== project.id) notFound();
  return { user, task, members: project.members };
});

export async function generateMetadata({ params }: Props) {
  const { id, taskId } = await params;
  return { title: (await loadTask(id, taskId)).task.title };
}

export default async function TaskPage({ params }: Props) {
  const { id, taskId } = await params;
  const { user, task, members } = await loadTask(id, taskId);
  return (
    <div className="flex flex-col gap-2 max-sm:pb-20 sm:gap-4">
      <BackLink href={`/projects/${id}`}>{task.project.name}</BackLink>
      <TaskDetailView task={task} members={members} user={{ id: user.id, name: user.name }} today={todayWib()} />
    </div>
  );
}
