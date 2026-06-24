import { Request, Response, NextFunction } from 'express';
import { handleError } from '../shared/utils/response';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  handleError(err, res);
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
  });
}
