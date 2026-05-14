import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

export function errorMiddleware(
  error: Error & Partial<AppError>,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Se o erro foi lançado por nós (AppError)
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    });
  }

  // Erros inesperados (ex: erro de sintaxe, banco fora do ar)
  console.error(error);
  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}