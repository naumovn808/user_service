import { Request, Response, NextFunction } from 'express';
import { z, ZodObject } from 'zod';

export const validateDto =
  (schema: ZodObject) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };