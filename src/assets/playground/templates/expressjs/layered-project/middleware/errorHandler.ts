import { ErrorRequestHandler, RequestHandler } from 'express';

// Services throw AppError; only this file knows how an error becomes an HTTP response.
export class AppError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'AppError';
  }
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Cannot ${req.method} ${req.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.log('  [unexpected error]', err instanceof Error ? err.message : err);
  res.status(500).json({ error: 'Internal server error' });
};
