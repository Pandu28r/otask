import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// Next.js reloads modules in dev, so keep one client on globalThis.
const store = globalThis as unknown as { db?: PrismaClient };

export const db = store.db ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

if (process.env.NODE_ENV !== 'production') store.db = db;
