/** An expected failure. The route wrapper turns it into a JSON answer; the message is shown to the user. */
export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const notFound = () => new AppError(404, 'NOT_FOUND', 'Data tidak ditemukan');
export const forbidden = () => new AppError(403, 'FORBIDDEN', 'Kamu tidak punya hak untuk aksi ini');
