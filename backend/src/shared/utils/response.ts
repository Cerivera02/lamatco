import { Response } from 'express';
import { ZodError } from 'zod';
import { AppError, ValidationError } from '../errors/AppError';
import { ApiResponse } from '../types';
import { isProduction } from '../../config/env';

export function sendSuccess<T>(res: Response, data: T, statusCode = 200, message?: string): void {
  const body: ApiResponse<T> = { success: true, data };
  if (message) body.message = message;
  res.status(statusCode).json(body);
}

export function sendError(res: Response, statusCode: number, message: string, errors?: Record<string, string[]>): void {
  const body: ApiResponse = { success: false, message };
  if (errors) body.errors = errors;
  res.status(statusCode).json(body);
}

export function handleError(error: unknown, res: Response): void {
  if (error instanceof AppError) {
    sendError(
      res,
      error.statusCode,
      error.message,
      error instanceof ValidationError ? error.errors : undefined,
    );
    return;
  }

  if (error instanceof ZodError) {
    const errors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join('.') || 'general';
      if (!errors[key]) errors[key] = [];
      errors[key].push(issue.message);
    }
    sendError(res, 400, 'Datos inválidos', errors);
    return;
  }

  console.error('Error no controlado:', error);
  sendError(res, 500, isProduction ? 'Error interno del servidor' : String(error));
}
