import { notFound } from 'next/navigation';
import { AppError } from './errors';

/** For pages: a 404 from a service becomes the "tidak ditemukan" page. */
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
}
