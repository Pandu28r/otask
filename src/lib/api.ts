import { Prisma } from '@prisma/client';
import { ZodError, type z } from 'zod';
import { MAX_JSON_BYTES, readBytes } from './body';
import { AppError, notFound } from './errors';
import { fieldErrors } from './field-errors';
import { getUser, type CurrentUser } from './session';

type Context<P> = { user: CurrentUser; params: P; request: Request };

/**
 * Wraps every Route Handler except /api/auth: checks the sender and the session first, then turns
 * the result or the error into JSON. Access to the data itself is checked in the service.
 */
export function route<P = Record<string, never>>(handler: (context: Context<P>) => Promise<unknown>) {
  return async (request: Request, { params }: { params: Promise<P> }): Promise<Response> => {
    try {
      if (isFromOtherSite(request)) throw new AppError(403, 'OTHER_SITE', 'Permintaan dari situs lain ditolak');
      const user = await getUser();
      if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Masuk dulu untuk melanjutkan');
      const values = await params;
      // PostgreSQL cannot store this character, so nothing has it in its id
      if (Object.values(values ?? {}).some((value) => String(value).includes('\0'))) throw notFound();
      const result = await handler({ user, params: values, request });
      if (result instanceof Response) return result;
      return result === undefined ? new Response(null, { status: 204 }) : Response.json(result);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/**
 * True when a page of another site or port sends a change with this browser's cookie (CSRF). SameSite=Lax
 * already stops other sites, but not another port or subdomain. Browsers always name the sender here;
 * without the header it is not a browser, so there is no visitor to misuse.
 */
function isFromOtherSite(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || request.method === 'GET') return false;
  if (!URL.canParse(origin)) return true; // also "null", from a sandboxed frame
  // Behind a proxy the Host header can be an internal name, so our public address counts too
  const own = process.env.BETTER_AUTH_URL;
  return new URL(origin).host !== request.headers.get('host') && !(own && new URL(own).origin === origin);
}

/** Reads the JSON body and checks it. Throws a 413 when it is too big, and a 422 for broken JSON and wrong input. */
export async function readBody<S extends z.ZodType>(request: Request, schema: S): Promise<z.output<S>> {
  const bytes = await readBytes(request, MAX_JSON_BYTES);
  if (!bytes) throw new AppError(413, 'BODY_TOO_BIG', 'Isian terlalu besar');
  let body: unknown;
  try {
    body = JSON.parse(bytes.toString(), (key, value) => {
      // PostgreSQL cannot store this character in text
      if (key.includes('\0') || (typeof value === 'string' && value.includes('\0'))) throw new AppError(422, 'INVALID_INPUT', 'Ada karakter yang tidak bisa disimpan');
      return value;
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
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
