/**
 * Prisma client singleton.
 * Uses lazy initialization — created on first call to getPrismaClient().
 */
import { PrismaClient } from '@prisma/client';
import { logger } from './logger.js';

let prismaClient: PrismaClient | null = null;

/**
 * Get the Prisma client singleton.
 * Logs queries in development mode.
 */
export function getPrismaClient(): PrismaClient {
  if (prismaClient) {
    return prismaClient;
  }

  const isDevOrTest =
    process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';

  prismaClient = new PrismaClient({
    log: isDevOrTest
      ? [
          { level: 'query', emit: 'event' },
          { level: 'error', emit: 'stdout' },
          { level: 'warn', emit: 'stdout' },
        ]
      : [{ level: 'error', emit: 'stdout' }],
  });

  if (isDevOrTest) {
    prismaClient.$on('query' as never, (e: { query: string; duration: number }) => {
      logger.debug(`Prisma query (${e.duration}ms): ${e.query}`);
    });
  }

  return prismaClient;
}

/**
 * Disconnect the Prisma client. Used in graceful shutdown and tests.
 */
export async function disconnectPrisma(): Promise<void> {
  if (prismaClient) {
    await prismaClient.$disconnect();
    prismaClient = null;
  }
}
