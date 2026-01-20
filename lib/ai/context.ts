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
    // 1. If content is already an array (API format), return as is
    if (Array.isArray(msg.content)) {
      return { role: msg.role, content: msg.content };
    }

    // 2. If content is a simple string, return as is
    if (typeof msg.content === 'string') {
      return { role: msg.role, content: msg.content };
    }

    // 3. If content is the UI object { text, attachments }
    if (typeof msg.content === 'object' && msg.content !== null) {
      const contentParts:
        | string
        | (
            | {
                type: 'text';
                text: string;
              }
            | {
                type: 'image_url';
                image_url: {
                  url: string;
                };
              }
          )[] = [];

      if (msg.content.text) {
        contentParts.push({ type: 'text', text: msg.content.text });
      }

      if (Array.isArray(msg.content.attachments)) {
        msg.content.attachments.forEach((att) => {
          if (att.type.startsWith('image/')) {
            contentParts.push({
              type: 'image_url',
              image_url: { url: att.data },
            });
          } else {
            // Append non-image file content as text
            contentParts.push({
              type: 'text',
              text: `\n[File: ${att.name}]\n${att.data}`,
            });
          }
        });
      }

      // Fallback if both text and attachments were empty
      if (contentParts.length === 0) {
        return { role: msg.role, content: '' };
      }

      return { role: msg.role, content: contentParts };
    }

    return { role: msg.role, content: String(msg.content || '') };
  });
}
