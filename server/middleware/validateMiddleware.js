import ApiError from '../utils/ApiError.js';

/**
 * Validates req.body (or req.query when target === 'query') against a Zod schema.
 */
export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ApiError(400, details[0]?.message || 'Validation failed', details));
    }
    if (target === 'body') {
      req.body = result.data;
    } else {
      req.validatedQuery = result.data;
    }
    return next();
  };
}
