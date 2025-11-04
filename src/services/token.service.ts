import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { prisma } from '../prisma-client';
import { UserDto } from '../dtos/user.dto';
import { $Enums } from '@prisma/client';

export interface ITokenPayload {
  id: string;
  email: string;
  role: $Enums.UserRole;
}

class TokenService {
  generateTokens(payload: ITokenPayload) {
    const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessTokenExpiresIn,
    } as SignOptions);

    const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshTokenExpiresIn,
    } as SignOptions);

    return { accessToken, refreshToken };
  }

  validateAccessToken(token: string): ITokenPayload | null {
    try {
      return jwt.verify(token, config.jwt.accessSecret) as ITokenPayload;
    } catch (e) {
      return null;
    }
  }

  validateRefreshToken(token: string): ITokenPayload | null {
    try {
      return jwt.verify(token, config.jwt.refreshSecret) as ITokenPayload;
    } catch (e) {
      return null;
    }
  }

  async saveToken(userId: string, refreshToken: string) {
    const tokenData = await prisma.token.findUnique({
      where: { userId },
    });
    if (tokenData) {
      return prisma.token.update({
        where: { userId },
        data: { refreshToken },
      });
    }
    return prisma.token.create({
      data: { userId, refreshToken },
    });
  }

  async removeToken(refreshToken: string) {
    return prisma.token.deleteMany({
      where: { refreshToken },
    });
  }

  async findToken(refreshToken: string) {
    return prisma.token.findFirst({
      where: { refreshToken },
    });
  }
}

export const tokenService = new TokenService();