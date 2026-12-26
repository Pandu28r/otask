import { Prisma } from '@prisma/client';
import { ZodError, type z } from 'zod';
import { AppError, notFound } from './errors';
import { getUser, type CurrentUser } from './session';

type Context<P> = { user: CurrentUser; params: P; request: Request };

/**
 * Wraps every Route Handler except /api/auth: checks the session first, then turns
 * the result or the error into JSON. Access to the data itself is checked in the service.
 */
export function route<P = Record<string, never>>(handler: (context: Context<P>) => Promise<unknown>) {
  return async (request: Request, { params }: { params: Promise<P> }): Promise<Response> => {
    try {
      const user = await getUser();
      if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Masuk dulu untuk melanjutkan');
      const result = await handler({ user, params: await params, request });
      if (result instanceof Response) return result;
      return result === undefined ? new Response(null, { status: 204 }) : Response.json(result);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Reads the JSON body and checks it. Throws a 422 for broken JSON and for wrong input. */
export async function readBody<S extends z.ZodType>(request: Request, schema: S): Promise<z.output<S>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError(422, 'INVALID_INPUT', 'Isi permintaan harus berupa JSON');
  }
  return schema.parse(body);
}

export function errorResponse(error: unknown): Response {
  const { status, code, message, fields } = toAppError(error);
  return Response.json({ error: { code, message, ...(fields && { fields }) } }, { status });
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) return new AppError(422, 'INVALID_INPUT', 'Ada isian yang belum benar', fieldErrors(error));
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return new AppError(409, 'DUPLICATE', 'Data ini sudah ada');
    if (error.code === 'P2003') return new AppError(422, 'INVALID_REFERENCE', 'Data yang dipilih sudah tidak tersedia');
    if (error.code === 'P2025') return notFound();
  }
  // Details stay in the server log
  console.error(error);
  return new AppError(500, 'INTERNAL', 'Ada masalah di server. Coba lagi sebentar lagi');
}

/** First message per field, in the shape the forms use. */
export function fieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const names = issue.code === 'unrecognized_keys' ? issue.keys : [issue.path.join('.')];
    for (const name of names) if (name) fields[name] ??= issue.message;
  }
  return fields;
}
