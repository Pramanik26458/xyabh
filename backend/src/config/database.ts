import { PrismaClient } from '@prisma/client';
import { logger } from './logger';

export const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

export const connectDatabase = async () => {
  try {
    await prisma.$connect();
    logger.info('Database Connected');
  } catch (error) {
    logger.error({ err: error }, 'Database Connection Failed');
    // Don't crash in test environment if using mock
    if (process.env.NODE_ENV !== 'test') {
      throw error;
    }
  }
};

export const disconnectDatabase = async () => {
  await prisma.$disconnect();
};
