import bcrypt from 'bcrypt';
import { prisma } from '../prisma-client';
import { ApiError } from '../exceptions/api-error.exception';
import { UserDto } from '../dtos/user.dto';
import { tokenService } from './token.service';
import { IRegisterUser, ILoginUser } from '../dtos/user-validation.dto';
import { Status } from '@prisma/client';

class UserService {
  // --- 1. Регистрация ---
  async register(dto: IRegisterUser) {
    const candidate = await prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (candidate) {
      throw ApiError.BadRequest(
        `Пользователь с email ${dto.email} уже существует`,
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await prisma.user.create({
      data: {
        ...dto,
        dob: new Date(dto.dob), 
        password: hashedPassword,
        // Роль по умолчанию USER, статус ACTIVE 
      },
    });

    const userDto = new UserDto(user);
    const tokens = tokenService.generateTokens({ ...userDto });
    await tokenService.saveToken(userDto.id, tokens.refreshToken);

    return { ...tokens, user: userDto };
  }

  async login(dto: ILoginUser) {
    const user = await prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw ApiError.BadRequest('Пользователь не найден');
    }
    
    if (user.status === Status.BLOCKED) {
        throw ApiError.Forbidden('Этот аккаунт заблокирован');
    }

    const isPassEquals = await bcrypt.compare(dto.password, user.password);
    if (!isPassEquals) {
      throw ApiError.BadRequest('Неверный пароль');
    }

    const userDto = new UserDto(user);
    const tokens = tokenService.generateTokens({ ...userDto });
    await tokenService.saveToken(userDto.id, tokens.refreshToken);

    return { ...tokens, user: userDto };
  }

  async logout(refreshToken: string) {
    await tokenService.removeToken(refreshToken);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw ApiError.UnauthorizedError();
    }
    
    const userData = tokenService.validateRefreshToken(refreshToken);
    const tokenFromDb = await tokenService.findToken(refreshToken);

    if (!userData || !tokenFromDb) {
      throw ApiError.UnauthorizedError();
    }

    const user = await prisma.user.findUnique({
      where: { id: userData.id },
    });
    
    if (!user || user.status === Status.BLOCKED) {
      throw ApiError.UnauthorizedError(); 
    }

    const userDto = new UserDto(user);
    const tokens = tokenService.generateTokens({ ...userDto });
    await tokenService.saveToken(userDto.id, tokens.refreshToken);

    return { ...tokens, user: userDto };
  }

  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw ApiError.NotFound('Пользователь не найден');
    }
    return new UserDto(user); 
  }


  async getAllUsers() {
    const users = await prisma.user.findMany();

    return users.map((user) => new UserDto(user));
  }


  async blockUser(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw ApiError.NotFound('Пользователь не найден');
    }
    
    const updatedUser = await prisma.user.update({
        where: { id },
        data: { status: Status.BLOCKED }
    });
    
    return new UserDto(updatedUser);
  }
}

export const userService = new UserService();