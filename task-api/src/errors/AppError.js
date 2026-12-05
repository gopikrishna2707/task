/**
 * Operational errors we expect and know how to present to clients.
 * Anything that is not an AppError is treated as a bug (500).
 */
export class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'INTERNAL_ERROR', details } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(message, { statusCode: 400, code: 'BAD_REQUEST', details });
  }

  static validation(details) {
    return new AppError('Validation failed', { statusCode: 400, code: 'VALIDATION_ERROR', details });
  }

  static notFound(resource, id) {
    return new AppError(`${resource} with id '${id}' not found`, {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }
}
