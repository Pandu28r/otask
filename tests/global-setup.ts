import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Brings otask_test up to date, so `npm test` works right after a clone. */
export default function setup() {
  if (!process.env.DATABASE_URL?.includes('/otask_test')) throw new Error('Tests must use otask_test');
  execFileSync('npx', ['--no-install', 'prisma', 'migrate', 'deploy'], { stdio: 'pipe' });
  return () => rmSync(path.join(tmpdir(), 'otask-test-files'), { recursive: true, force: true });
}
