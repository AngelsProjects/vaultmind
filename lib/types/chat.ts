import { z } from 'zod';

/**
 * Supported file attachment types
 */
export const AttachmentTypeSchema = z.enum([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'text/plain',
  'text/markdown',
  'application/json',
  'text/csv',
  'text/xml',
  'text/html',
  'text',
  'image_url',
]);

export type AttachmentType = z.infer<typeof AttachmentTypeSchema>;

/**
 * File attachment schema
 */
export const AttachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: AttachmentTypeSchema,
  size: z.number(),
  data: z.string(), // base64 encoded
});

export type Attachment = z.infer<typeof AttachmentSchema>;

/**
 * Message content for UI (client-side)
 * Can be simple text or text with attachments
 */
export const MessageContentSchema = z.union([
  z.string(), // Simple text message
  z.object({
    text: z.string(),
    attachments: z.array(AttachmentSchema),
  }), // Message with attachments
]);

export type MessageContent = z.infer<typeof MessageContentSchema>;

/**
 * Content part schemas for API (OpenAI/OpenRouter format)
 */
export const TextContentPartSchema = z.object({
  type: z.literal('text'),
  text: z.string(),
});

export const ImageContentPartSchema = z.object({
  type: z.literal('image_url'),
  image_url: z.object({
    url: z.string(),
  }),
});

export const ContentPartSchema = z.union([
  TextContentPartSchema,
  ImageContentPartSchema,
]);

/**
 * API content format (for OpenRouter/OpenAI)
 */
export const APIContentSchema = z.union([
  z.string(),
  z.array(ContentPartSchema),
]);

export type APIContent = z.infer<typeof APIContentSchema>;

/**
 * API message format (for OpenRouter/OpenAI)
 */
export const APIMessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: APIContentSchema,
});

export type APIMessage = z.infer<typeof APIMessageSchema>;

/**
 * OpenRouter message (same as API message)
 */
export type OpenRouterMessage = APIMessage;

/**
 * Chat message with UI metadata (id, timestamp)
 * Used for client-side message tracking
 * Uses MessageContent (with attachments) instead of APIContent
 */
export const MessageSchema = z.object({
  id: z.string().optional(),
  role: z.enum(['user', 'assistant', 'system']),
  content: MessageContentSchema, // Use UI content format
  timestamp: z.number().optional(),
});

export type Message = z.infer<typeof MessageSchema>;

/**
 * Chat request body
 */
export const ChatRequestSchema = z.object({
  messages: z.array(APIMessageSchema),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

/**
 * SSE stream chunk
 */
export interface StreamChunk {
  content: string;
  done: boolean;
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
