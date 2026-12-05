import { AppError } from '../errors/AppError.js';
import { env } from '../config/env.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, {
    statusCode: 404,
    code: 'ROUTE_NOT_FOUND',
  }));
};

// Express recognises error handlers by their 4-argument signature.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  // Malformed JSON from body-parser
  if (err.type === 'entity.parse.failed') {
    err = AppError.badRequest('Malformed JSON body');
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  // Unexpected error: log everything, expose nothing in production.
  console.error(err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
    },
  });
};
