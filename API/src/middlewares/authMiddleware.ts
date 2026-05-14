import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError';

interface TokenPayload {
  sub: string;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError('Token não fornecido', 401);
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    throw new AppError('Token malformatado', 401);
  }

  const [scheme, token] = parts;

  // Primeiro garantimos que ambos existem (Type Guard)
  if (!scheme || !token) {
    throw new AppError('Token malformatado', 401);
  }

  // Agora o TS sabe que 'scheme' é string e aceita o .test() sem erros
  if (!/^Bearer$/i.test(scheme)) {
    throw new AppError('Token malformatado', 401);
  }

  try {
    const secret = process.env.JWT_SECRET ?? 'default_secret';
    
    // O TS sabe que 'token' é string devido ao check de existência acima
    const decoded = jwt.verify(token, secret);

    const { sub } = decoded as TokenPayload;

    req.user = { id: sub };

    return next();
  } catch {
    throw new AppError('Token inválido ou expirado', 401);
  }
}