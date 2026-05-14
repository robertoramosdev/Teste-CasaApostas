import type { Request, Response, NextFunction } from 'express';

export const resolve = (handler: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    return Promise.resolve(handler(req, res, next)).catch(next);
  };
};