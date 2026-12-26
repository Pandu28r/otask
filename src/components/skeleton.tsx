import { cn } from 'cn';

/** Still gray block, on purpose without a shimmer. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('rounded-[4px] bg-border', className)} />;
}
