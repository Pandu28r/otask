import 'dotenv/config';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Tests empty the tables, so they always use otask_test, never the app database.
const url = new URL(process.env.DATABASE_URL!);
url.pathname = '/otask_test';
process.env.DATABASE_URL = url.toString(); // for global-setup.ts

export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: 'tests/global-setup.ts',
    env: { DATABASE_URL: url.toString(), UPLOAD_DIR: path.join(tmpdir(), 'otask-test-files') },
    fileParallelism: false, // the files share one database
    // Every test talks to a real database. On a slow or busy computer the defaults are too short,
    // and a test that is cut off keeps its queries running into the next one.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
