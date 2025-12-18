import {
  APIMessage,
  Message,
  MessageContent,
  APIContent,
} from '../types/chatv2';

/**
 * Apply sliding window to conversation history
 * Keeps only the most recent N messages to prevent unbounded growth
 * Default: 12 messages (as per Chat Memory setting)
 */
export function applyContextWindow(
  messages: APIMessage[],
  maxMessages: number = 12
): APIMessage[] {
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
    0
  );
}

/**
 * Check if conversation is approaching token limits
 * Claude Sonnet 4.5 context window: 200k tokens
 */
export function isApproachingTokenLimit(
  messages: Message[],
  warningThreshold: number = 150000
): boolean {
  return estimateTokenCount(messages) > warningThreshold;
}
