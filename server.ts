import app from './app';
import { config } from './src/config';
import { prisma } from './src/prisma-client';

const startServer = async () => {
  try {

    await prisma.$connect();
    console.log('Database connected successfully.');

    app.listen(config.port, () => {
      console.log(`Server started on http://localhost:${config.port}`);
    });
  } catch (e: any) {
    console.error('Failed to start server:', e.message);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();