import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError, errorResponse } from '../utils/response';
import { logger } from '../config/logger';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(
    {
      err: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
    },
    'Handled error in request pipeline'
  );

  // AppError (operational error)
  if (err instanceof AppError) {
    return errorResponse(res, err.message, err.statusCode, err.code, err.details);
  }

  // Zod validation error
  if (err instanceof ZodError) {
    const formatted = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return errorResponse(res, 'Validation failed for request parameters', 422, 'VALIDATION_ERROR', formatted);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid authentication token signature', 401, 'INVALID_TOKEN');
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Access token has expired', 401, 'TOKEN_EXPIRED');
  }

  // Prisma duplicate key or record not found 
  if (err.code === 'P2002') {
    return errorResponse(res, 'A record with that unique field already exists', 409, 'DUPLICATE_RECORD', {
      target: err.meta?.target,
    });
  }

  if (err.code === 'P2025') {
    return errorResponse(res, 'Requested resource was not found in the database', 404, 'NOT_FOUND');
  }

  // Fallback 500
  return errorResponse(
    res,
    process.env.NODE_ENV === 'production'
      ? 'An unexpected internal server error occurred'
      : err.message || 'Internal Server Error',
    500,
    'INTERNAL_SERVER_ERROR'
  );
};
