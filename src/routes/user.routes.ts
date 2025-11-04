import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { validateDto } from '../middlewares/validate.middleware';
import {
  registerUserSchema,
  loginUserSchema,
} from '../dtos/user-validation.dto';
import { authMiddleware } from '../middlewares/auth.middleware';
import { checkRoleMiddleware } from '../middlewares/role.middleware';

const router = Router();

// 1. Регистрация
router.post(
  '/register',
  validateDto(registerUserSchema),
  userController.register,
);

// 2. Авторизация
router.post('/login', validateDto(loginUserSchema), userController.login);

//  Logout
router.post('/logout', userController.logout);

// Refresh токена
router.get('/refresh', userController.refresh);


router.get('/:id', authMiddleware, userController.getUserById);

// 4. Получение списка пользователей (Только Админ)
router.get(
  '/',
  authMiddleware,
  checkRoleMiddleware('ADMIN'),
  userController.getAllUsers,
);

// 5. Блокировка пользователя 

router.patch('/:id/block', authMiddleware, userController.blockUser);

export default router;