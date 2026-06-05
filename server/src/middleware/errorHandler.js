// 404 handler for unmatched routes.
export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}`, errors: [] });
}

// Central error handler. Always responds with { message, errors }.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;

  // Prisma "record not found" on update/delete.
  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Resource not found', errors: [] });
  }
  // Prisma unique constraint violation.
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with this value already exists', errors: [] });
  }

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }

  res.status(status).json({
    message: err.message || 'Internal server error',
    errors: Array.isArray(err.errors) ? err.errors : [],
  });
}

// Helper to throw HTTP errors with a status code from anywhere in the app.
export class HttpError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export default errorHandler;
