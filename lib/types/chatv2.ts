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
 * Message content can be text or multimodal (text + attachments)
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
 * Chat message with support for attachments
 */
export const MessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: MessageContentSchema,
  timestamp: z.number(),
});

export type Message = z.infer<typeof MessageSchema>;

/**
 * API message format (simplified for OpenRouter)
 */
export const APIMessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.union([
    z.string(),
    z.array(
      z.union([
        z.object({ type: z.literal('text'), text: z.string() }),
        z.object({
          type: z.literal('image_url'),
          image_url: z.object({
            url: z.string(), // data:image/...;base64,... format
            detail: z.enum(['low', 'high', 'auto']).optional(),
          }),
        }),
      ])
    ),
  ]),
});

export type APIMessage = z.infer<typeof APIMessageSchema>;

/**
 * OpenRouter message (includes system role)
 */
export type OpenRouterMessage = APIMessage;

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
