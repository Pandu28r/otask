import type { ZodError } from 'zod';

/** First message per field, in the shape the forms use. */
export function fieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const names = issue.code === 'unrecognized_keys' ? issue.keys : [issue.path.join('.')];
    for (const name of names) if (name) fields[name] ??= issue.message;
  }
  return fields;
}
