import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { MiniColumn } from '@/components/status-folder';
import { firstName } from '@/lib/names';
import { STATUSES } from '@/lib/status';
import type { ProjectSummary } from '@/services/projects';
import Link from 'next/link';

const MAX_AVATARS = 4;

export function ProjectCard({ project, userId }: { project: ProjectSummary; userId: string }) {
  const { members, taskCounts, lateCount, owner } = project;
  const hidden = members.length - MAX_AVATARS;
  const allDone = taskCounts.DONE > 0 && taskCounts.TODO + taskCounts.IN_PROGRESS === 0;

  return (
    <li className="relative flex min-w-0 flex-col gap-4 rounded-lg border bg-surface p-4 hover:border-input lg:p-5">
      <div>
        <h2 className="text-lg leading-[1.35] font-extrabold break-words">
          {/* The link covers the whole card */}
          <Link href={`/projects/${project.id}`} className="outline-none! after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink">{project.name}</Link>
        </h2>
        {project.description && <p className="mt-0.5 truncate text-muted-foreground">{project.description}</p>}
      </div>

      <dl className="mt-auto grid grid-cols-3 gap-1.5">
        {STATUSES.map((status) => <MiniColumn key={status} status={status} count={taskCounts[status]} />)}
      </dl>

      <div className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="flex">
          <span className="sr-only">{members.length} anggota.</span>
          {members.slice(0, MAX_AVATARS).map((member, i) => (
            <span key={member.id} className={`flex rounded-full bg-surface p-0.5 ${i ? '-ml-2' : ''}`}><Avatar name={member.name} size={28} /></span>
          ))}
          {hidden > 0 && <span aria-hidden="true" className="ml-1 self-center font-semibold text-muted-foreground">+{hidden}</span>}
        </span>
        <span className="flex-1 font-semibold whitespace-nowrap">Owner: {owner.id === userId ? 'kamu' : firstName(owner.name)}</span>
        {lateCount > 0 && <span className="flex items-center gap-1.5 font-bold text-late"><Icon name="calendar" size={16} />{lateCount} task telat</span>}
        {allDone && <span className="flex items-center gap-1.5 font-bold"><Icon name="check" size={16} strokeWidth={3} />Semua selesai</span>}
        {!project.isMember && <span className="text-muted-foreground">Kamu bukan anggota</span>}
      </div>
    </li>
  );
}
