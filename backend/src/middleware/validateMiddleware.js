import { ApiError } from './errorMiddleware.js';

function formatZodIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || 'input',
    message: issue.message,
  }));
}

export function validateQuery(schema) {
  return function validateQueryMiddleware(req, _res, next) {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(new ApiError(400, 'Invalid query parameters', formatZodIssues(result.error.issues)));
    }
    req.validatedQuery = result.data;
    return next();
  };
}

export function validateParams(schema) {
  return function validateParamsMiddleware(req, _res, next) {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return next(new ApiError(400, 'Invalid route parameters', formatZodIssues(result.error.issues)));
    }
    req.validatedParams = result.data;
    return next();
  };
}

export function validateBody(schema) {
  return function validateBodyMiddleware(req, _res, next) {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new ApiError(400, 'Validation failed', formatZodIssues(result.error.issues)));
    }
    req.validatedBody = result.data;
    return next();
  };
}

