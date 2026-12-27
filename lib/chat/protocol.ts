import { z } from 'zod';
import { MODEL_IDS } from './models';

export const MAX_BODY_BYTES = 500_000;
export const MAX_MESSAGES = 40;

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ChatRequestSchema = z.object({
  mode: z.enum(['demo', 'live']),
  model: z.enum(MODEL_IDS),
  messages: z
    .array(ChatMessageSchema)
    .min(1)
    .max(MAX_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === 'user', {
      message: 'The last message must come from the user',
    }),
});
export type ChatRequest = z.infer<typeof ChatRequestSchema>;

/** One server-sent event of the reply. `done` is only sent after a complete reply. */
export type ChatEvent =
  | { type: 'delta'; text: string }
  | { type: 'error'; message: string }
  | { type: 'done' };

export const API_KEY_PATTERN = /^sk-or-[\w-]{16,200}$/;
