import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../exceptions/api-error.exception';
import { $Enums } from '@prisma/client';


export const checkRoleMiddleware =
  (role: $Enums.UserRole) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(ApiError.UnauthorizedError());
      }

      if (req.user.role !== role) {
        return next(ApiError.Forbidden('Недостаточно прав для доступа'));
      }
      
      next();
    } catch (e) {
      next(e);
    }
  };