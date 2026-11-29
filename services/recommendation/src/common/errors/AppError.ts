export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const unauthorized = (msg = 'Unauthorized') => new AppError(401, msg);
export const badRequest = (msg: string, details?: unknown) => new AppError(400, msg, details);
