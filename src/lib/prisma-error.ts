import { Prisma } from '@prisma/client';

/** P2002: duplicate, P2003: broken reference, P2025: not found. */
export function isPrismaError(error: unknown, code: 'P2002' | 'P2003' | 'P2025') {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}
