import { BackLink } from '@/components/back-link';
import { orNotFound } from '@/lib/page';
import { requireUser } from '@/lib/session';
import { listMembers } from '@/services/members';
import { getProject } from '@/services/projects';
import { listTasks } from '@/services/tasks';
import { MemberList } from './member-list';

export const metadata = { title: 'Anggota project' };

export default async function MembersPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [project, members, tasks] = await orNotFound(Promise.all([getProject(user, id), listMembers(user, id), listTasks(user, id)]));
  return (
    <div className="flex flex-col gap-2 sm:gap-4">
      <BackLink href={`/projects/${id}`}>{project.name}</BackLink>
      <MemberList
        project={{ id, canManage: project.canManage, owner: project.owner }}
        members={members}
        tasks={tasks.map((task) => ({ id: task.id, title: task.title, status: task.status, assigneeId: task.assignee.id }))}
        userId={user.id}
      />
    </div>
  );
}
