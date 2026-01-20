import { APIMessage, Message, MessageContent, APIContent } from '../types/chat';

/**
 * Apply sliding window to conversation history
 * Keeps only the most recent N messages to prevent unbounded growth
 * Default: 12 messages (as per Chat Memory setting)
 */
export function applyContextWindow(
  messages: Message[],
  maxMessages: number = 12,
): Message[] {
  if (messages.length <= maxMessages) {
    return messages;
  }

  // Keep the most recent messages
  return messages.slice(-maxMessages);
}

/**
 * Format messages for OpenRouter API
 * Removes client-side metadata (id, timestamp) from full Message objects
 */
export function formatMessagesForAPI(messages: Message[]): APIMessage[] {
  return messages.map((msg) => ({
    role: msg.role,
    content: msg.content as APIContent, // Cast since Message uses MessageContent
  }));
}

/**
 * Calculate approximate token count for MessageContent (UI format)
 */
function estimateMessageContentTokens(content: MessageContent): number {
  if (typeof content === 'string') {
    return Math.ceil(content.length / 4);
  }

  // For content with attachments
  let totalChars = content.text.length;

  // Add rough token estimate for each attachment
  content.attachments.forEach((attachment) => {
    if (attachment.type.startsWith('image/')) {
      // Images consume more tokens
      totalChars += 1000;
    } else {
      // Text files - decode and count
      try {
        const decodedText = atob(attachment.data);
        totalChars += decodedText.length;
      } catch {
        totalChars += 100; // Fallback estimate
      }
    }
  });

  return Math.ceil(totalChars / 4);
}

/**
 * Calculate approximate token count
 * Rough estimate: 1 token ≈ 4 characters
 */
export function estimateTokenCount(messages: Message[]): number {
  return messages.reduce(
    (sum, msg) => sum + estimateMessageContentTokens(msg.content),
    0,
  );
}

/**
 * Check if conversation is approaching token limits
 * Claude Sonnet 4.5 context window: 200k tokens
 */
export function isApproachingTokenLimit(
  messages: Message[],
  warningThreshold: number = 150000,
): boolean {
  return estimateTokenCount(messages) > warningThreshold;
}

export function transformMessagesForAPI(messages: Message[]): APIMessage[] {
  return messages.map((msg) => {
    const role = msg.role;

    // 1. Handle simple string content
    if (typeof msg.content === 'string') {
      return { role, content: msg.content as APIContent };
    }

    // 2. Handle UI MessageContent object { text: string, attachments: Attachment[] }
    if (
      typeof msg.content === 'object' &&
      msg.content !== null &&
      !Array.isArray(msg.content)
    ) {
      type Part =
        | { type: 'text'; text: string }
        | { type: 'image_url'; image_url: { url: string } }
        | {
            id?: string;
            name?: string;
            type:
              | 'image/png'
              | 'image/jpeg'
              | 'image/jpg'
              | 'image/webp'
              | 'image/gif'
              | 'text/plain'
              | 'text/markdown'
              | 'application/json'
              | 'text/csv'
              | 'text/xml'
              | 'text/html';
            size?: number;
            data?: string;
          };

      const parts: Part[] = [];

      // Add text part if it exists and isn't empty
      if (msg.content.text && msg.content.text.trim() !== '') {
        parts.push({
          type: 'text',
          text: msg.content.text,
        });
      }

      // Add attachments
      if (Array.isArray(msg.content.attachments)) {
        msg.content.attachments.forEach((att) => {
          if (att.type.startsWith('image/')) {
            parts.push({
              type: 'image_url',
              image_url: {
                url: att.data, // Ensure this is the full data:image/... string
              },
            });
          } else {
            // For non-image files, append to text parts
            parts.push({
              type: 'text',
              text: `\n[File: ${att.name}]\n${att.data}`,
            });
          }
        });
      }

      // If we have no parts but it's a user message, the API requires content.
      if (parts.length === 0) {
        return { role, content: '' as APIContent };
      }

      // If there's only one part and it's text, some SDKs prefer a string
      if (parts.length === 1 && parts[0]?.type === 'text') {
        return { role, content: parts[0].text as APIContent };
      }

      return { role, content: parts as APIContent };
    }

    // 3. If it's already an array (API format), validate parts
    if (Array.isArray(msg.content)) {
      const validatedParts = msg.content.map((part) => {
        if (part.type === 'text') {
          return { type: 'text', text: part.text || '' };
        }
        if (part.type === 'image_url') {
          return {
            type: 'image_url',
            image_url: { url: part.image_url?.url || part.imageUrl?.url || '' },
          };
        }
        return part;
      });
      return { role, content: validatedParts as APIContent };
    }

    return { role, content: String(msg.content || '') as APIContent };
  });
}
