import { buildOpenApi } from '@/lib/openapi';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';

const doc = buildOpenApi();
const documented = Object.entries(doc.paths).flatMap(([url, methods]) => Object.keys(methods).map((method) => `${method.toUpperCase()} ${url}`));

it('documents every endpoint, and nothing that does not exist', () => {
  const root = path.resolve('src/app');
  const real = readdirSync(path.join(root, 'api'), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('route.ts') && !file.includes('[...all]'))
    .flatMap((file) => {
      const url = `/api/${path.dirname(file).replace(/\[(\w+)\]/g, '{$1}')}`;
      return [...readFileSync(path.join(root, 'api', file), 'utf8').matchAll(/export const (GET|POST|PATCH|PUT|DELETE)\b/g)].map(([, method]) => `${method} ${url}`);
    });
  expect(real.length).toBeGreaterThan(15);
  // Better Auth has its own routes behind one file
  expect(documented.filter((line) => !line.includes('/api/auth/')).sort()).toEqual(real.sort());
});

it('takes the input rules from the Zod schemas', () => {
  const { schema } = doc.paths['/api/projects/{id}/tasks'].post.requestBody!.content['application/json' as never] as { schema: object };
  expect(schema).toMatchObject({ required: ['title', 'description', 'assigneeId', 'dueDate', 'priority'], properties: { title: { maxLength: 200 }, priority: { enum: ['LOW', 'MEDIUM', 'HIGH'] } } });
  expect(doc.paths['/api/projects/{id}/tasks'].get.parameters.map((p) => p.name)).toEqual(['id', 'q', 'status', 'assigneeId']);
});
