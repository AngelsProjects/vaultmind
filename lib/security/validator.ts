import { z } from 'zod';
import { ChatRequestSchema } from '../types/chat';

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
  OPENROUTER_API_KEY: z
    .string()
    .min(1, 'OpenRouter API key is required')
    .optional(),
  OPENROUTER_MODEL: z.string().default('anthropic/claude-sonnet-4.5'),

  // App configuration
  OPENROUTER_APP_URL: z.string().url().default('http://localhost:3000'),
  OPENROUTER_APP_NAME: z.string().default('Vaultmind'),

  // Model parameters
  OPENROUTER_MAX_TOKENS: z.coerce.number().default(0),
  OPENROUTER_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.25),
  OPENROUTER_TOP_P: z.coerce.number().min(0).max(1).default(0.9),
  OPENROUTER_TOP_K: z.coerce.number().default(50),
  OPENROUTER_FREQUENCY_PENALTY: z.coerce.number().min(-2).max(2).default(0.3),
  OPENROUTER_PRESENCE_PENALTY: z.coerce.number().min(-2).max(2).default(0.0),
  OPENROUTER_REPETITION_PENALTY: z.coerce.number().min(0).max(2).default(1.1),
  OPENROUTER_MIN_P: z.coerce.number().min(0).max(1).default(0.05),
  OPENROUTER_TOP_A: z.coerce.number().min(0).max(1).default(0.0),

  // Reasoning parameters
  OPENROUTER_ENABLE_REASONING: z
    .string()
    .transform((val) => val === 'true')
    .pipe(z.boolean())
    .default(true),
  OPENROUTER_REASONING_EFFORT: z
    .enum(['low', 'medium', 'high'])
    .default('high'),

  // Rate limiting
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
  // eslint-disable-next-line no-console
  console.log('✅ Environment validated successfully');
  return validatedEnv;
}

/**
 * Get validated environment config
 * Auto-validates on first access
 */
export function getEnv() {
  if (!validatedEnv) {
    // Auto-validate on first access
    return validateEnv();
  }
  return validatedEnv;
}
