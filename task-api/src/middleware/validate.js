import { AppError } from '../errors/AppError.js';

/**
 * Validates req.body / req.params / req.query against zod schemas.
 * Parsed (coerced, trimmed, defaulted) values are placed on req.valid,
 * because req.query is read-only in Express 5.
 */
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  const issues = [];

  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part]);
    if (result.success) {
      req.valid[part] = result.data;
    } else {
      issues.push(
        ...result.error.issues.map((i) => ({
          in: part,
          path: i.path.join('.'),
          message: i.message,
        })),
      );
    }
  }

  if (issues.length > 0) return next(AppError.validation(issues));
  next();
};
