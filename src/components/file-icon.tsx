import { fileKind } from '@/lib/files';
import { Icon } from './icon';

export function FileIcon({ name }: { name: string }) {
  const kind = fileKind(name);
  if (!kind) return <Icon name="file" size={32} />;
  // eslint-disable-next-line @next/next/no-img-element -- small local SVG, nothing to optimize
  return <img src={`/status/file-${kind}.svg`} alt="" width={32} height={38} className="shrink-0" />;
}
