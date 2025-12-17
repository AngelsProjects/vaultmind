import { z } from 'zod';
import { ChatRequestSchema } from '@/lib/types/chat';

/**
 * Validate incoming chat request
 * Throws ZodError if validation fails
 */
export function validateChatRequest(data: unknown) {
  return ChatRequestSchema.parse(data);
}

/**
 * Safe validation that returns result object
 */
export function safeParseChatRequest(data: unknown) {
  return ChatRequestSchema.safeParse(data);
}

/**
 * Environment variable validation
 * Called at server startup to fail fast
 */
const EnvSchema = z.object({
  OPENROUTER_API_KEY: z.string().min(1, 'OpenRouter API key is required'),
  OPENROUTER_MODEL: z.string().default('anthropic/claude-sonnet-4.5'),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().default(10),
  RATE_LIMIT_PER_HOUR: z.coerce.number().default(100),
});

let validatedEnv: z.infer<typeof EnvSchema> | null = null;

export function validateEnv() {
  if (validatedEnv) {
    return validatedEnv;
  }

  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Environment validation failed:');
    console.error(result.error.flatten().fieldErrors);
    throw new Error('Invalid environment configuration');
  }

  validatedEnv = result.data;
  return validatedEnv;
}

/**
 * Get validated environment config
 * Throws if not validated yet
 */
export function getEnv() {
  if (!validatedEnv) {
    throw new Error('Environment not validated. Call validateEnv() first.');
  }
  return validatedEnv;
}
