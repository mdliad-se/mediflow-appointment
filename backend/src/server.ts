/**
 * Server entry point.
 * Runs boot assertions (PostgreSQL, Redis, env vars) and starts listening.
 */
import { getConfig } from './config/env.js';
import { createApp } from './app.js';
import { getPrismaClient, disconnectPrisma } from './lib/prisma.js';
import { getRedisClient, disconnectRedis } from './lib/redis.js';
import { logger } from './lib/logger.js';

async function boot(): Promise<void> {
  // 1. Validate environment variables (throws on failure)
  const config = getConfig();
  logger.info('✓ Environment variables validated');

  // 2. Assert PostgreSQL connection
  const prisma = getPrismaClient();
  try {
    await prisma.$queryRawUnsafe('SELECT 1');
    logger.info('✓ PostgreSQL connected');
  } catch (err) {
    throw new Error(
      `PostgreSQL connection failed: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  // 3. Assert Redis connection
  const redis = getRedisClient();
  try {
    await redis.connect();
    const pong = await redis.ping();
    if (pong !== 'PONG') {
      throw new Error(`Redis ping returned unexpected response: ${pong}`);
    }
    logger.info('✓ Redis connected');
  } catch (err) {
    throw new Error(
      `Redis connection failed: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  // 4. Start Express server
  const app = createApp();
  const server = app.listen(config.PORT, () => {
    logger.info(`MediFlow backend listening on http://localhost:${config.PORT}`);
    logger.info(`Environment: ${config.NODE_ENV}`);
  });

  // 5. Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectPrisma();
      await disconnectRedis();
      logger.info('Shutdown complete');
      process.exit(0);
    });

    // Force exit after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

boot().catch((err) => {
  logger.error('Boot failed:', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
