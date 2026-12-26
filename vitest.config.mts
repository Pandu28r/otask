import 'dotenv/config';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Tests empty the tables, so they always use otask_test, never the app database.
const url = new URL(process.env.DATABASE_URL!);
url.pathname = '/otask_test';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/**/*.test.ts'],
    env: { DATABASE_URL: url.toString() },
    fileParallelism: false, // the files share one database
  },
});
