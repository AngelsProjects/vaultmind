import { z } from 'zod';

/**
 * Message role types (user or assistant only)
 * System messages are injected server-side, never from client
 */
export type MessageRole = 'user' | 'assistant';

/**
 * Core message structure
 * Lives only in client memory, never persisted
 */
export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp?: number;
}

/**
 * Request body schema for /api/chat
 */
export const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant', 'system']),
        content: z.string().min(1).max(10000),
      })
    )
    .min(1)
    .max(50), // Hard limit on conversation depth
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

/**
 * API message format (without client-side metadata)
 */
export interface APIMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * OpenRouter message format (includes system role)
 */
export interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * Streaming response chunk
 */
export interface StreamChunk {
  content: string;
  done: boolean;
}

/**
 * Error response from API
 */
export interface ErrorResponse {
  error: string;
  code?: string | undefined;
  details?: string | undefined;
}

/**
 * Secret detection result
 */
export interface SecretMatch {
  type: string;
  pattern: string;
  position: number;
  messageIndex?: number;
}

/**
 * Rate limit state
 */
export interface RateLimitState {
  count: number;
  windowStart: number;
  resetAt: number;
}
