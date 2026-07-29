/**
 * Environment configuration with Zod validation.
 * Validates all required environment variables at startup.
 */
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  WHATSAPP_API_KEY: z.string().min(1, 'WHATSAPP_API_KEY is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Config = z.infer<typeof envSchema>;

let cachedConfig: Config | null = null;

/**
 * Parse and validate environment variables.
 * Caches the result after first successful parse.
 * Throws ZodError with detailed messages if validation fails.
 */
export function getConfig(): Config {
  if (cachedConfig) {
    return cachedConfig;
  }
  cachedConfig = envSchema.parse(process.env);
  return cachedConfig;
}

/**
 * Reset the cached config. Only used in tests.
 */
export function resetConfig(): void {
  cachedConfig = null;
}
