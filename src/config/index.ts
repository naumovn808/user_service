import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET!,
    refreshSecret: process.env.JWT_REFRESH_SECRET!,
    accessTokenExpiresIn: '15m',
    refreshTokenExpiresIn: '30d',
  },
};

// Валидация, что секреты существуют
if (!config.jwt.accessSecret || !config.jwt.refreshSecret) {
  throw new Error('FATAL ERROR: JWT secrets are not defined in .env file');
}