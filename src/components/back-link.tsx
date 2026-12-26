import Link from 'next/link';
import { Icon } from './icon';

/** On phones this sits in the header, in the place HomeLink leaves free. */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="flex min-h-11 max-w-full items-center gap-1 self-start font-semibold text-muted-foreground hover:text-ink max-sm:absolute max-sm:top-1.5 max-sm:left-3 max-sm:max-w-[calc(100%-88px)] sm:-ml-1 lg:-mt-3">
      <Icon name="back" /><span className="truncate">{children}</span>
    </Link>
  );
}
