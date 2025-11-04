import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../exceptions/api-error.exception';
import { tokenService, ITokenPayload } from '../services/token.service';


declare global {
  namespace Express {
    interface Request {
      user?: ITokenPayload;
    }
  }
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return next(ApiError.UnauthorizedError());
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(ApiError.UnauthorizedError());
    }

    const userData = tokenService.validateAccessToken(token);
    if (!userData) {
      return next(ApiError.UnauthorizedError());
    }

    req.user = userData;
    next();
  } catch (e) {
    next(ApiError.UnauthorizedError());
  }
}