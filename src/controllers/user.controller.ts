import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { ApiError } from '../exceptions/api-error.exception';

// 30 дней в мс
const REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

class UserController {
  // --- 1. Регистрация ---
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, fio, dob } = req.body;
      const userData = await userService.register({ email, password, fio, dob });
      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: REFRESH_COOKIE_MAX_AGE,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (e) {
      next(e);
    }
  }

  // --- 2. Авторизация ---
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const userData = await userService.login({ email, password });
      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: REFRESH_COOKIE_MAX_AGE,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (e) {
      next(e);
    }
  }

  // ---  Logout ---
  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.cookies;
      await userService.logout(refreshToken);
      res.clearCookie('refreshToken');
      return res.status(200).json({ message: 'Выход выполнен' });
    } catch (e) {
      next(e);
    }
  }

  // ---  Refresh ---
  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.cookies;
      const userData = await userService.refresh(refreshToken);
      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: REFRESH_COOKIE_MAX_AGE,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (e) {
      next(e);
    }
  }

  // --- 3. Получение пользователя по ID ---
  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const requestedUserId = req.params.id;
      const initiator = req.user!; 

      if (initiator.role !== 'ADMIN' && initiator.id !== requestedUserId) {
        throw ApiError.Forbidden('Недостаточно прав для просмотра пользователя');
      }

      const user = await userService.getUserById(requestedUserId);
      return res.json(user);
    } catch (e) {
      next(e);
    }
  }

  // --- 4. Получение списка пользователей ---
  async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.getAllUsers();
      return res.json(users);
    } catch (e) {
      next(e);
    }
  }

  // --- 5. Блокировка пользователя ---
  async blockUser(req: Request, res: Response, next: NextFunction) {
    try {
      const userIdToBlock = req.params.id;
      const initiator = req.user!;

      if (initiator.role !== 'ADMIN' && initiator.id !== userIdToBlock) {
        throw ApiError.Forbidden('Недостаточно прав для блокировки пользователя');
      }

      const user = await userService.blockUser(userIdToBlock);
      return res.json(user);
    } catch (e) {
      next(e);
    }
  }
}

export const userController = new UserController();