import { APIMessage, Message, Content } from '../types/chatv2';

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
    content: msg.content,
  }));
}

/**
 * Calculate approximate token count for Content
 */
function estimateContentTokens(content: Content): number {
  if (typeof content === 'string') {
    return Math.ceil(content.length / 4);
  }

  // For array of content parts
  const totalChars = content.reduce((sum, part) => {
    if (part.type === 'text') {
      return sum + part.text.length;
    }
    // Images approximately consume more tokens
    return sum + 1000; // Rough estimate for image
  }, 0);

  return Math.ceil(totalChars / 4);
}

/**
 * Calculate approximate token count
 * Rough estimate: 1 token ≈ 4 characters
 */
export function estimateTokenCount(messages: Message[]): number {
  return messages.reduce(
    (sum, msg) => sum + estimateContentTokens(msg.content),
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
