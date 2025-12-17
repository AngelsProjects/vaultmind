import type { Message, APIMessage } from '@/lib/types/chat';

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
 * Calculate approximate token count
 * Rough estimate: 1 token ≈ 4 characters
 */
export function estimateTokenCount(messages: Message[]): number {
  const totalChars = messages.reduce((sum, msg) => sum + msg.content.length, 0);
  return Math.ceil(totalChars / 4);
}

/**
 * Check if conversation is approaching token limits
 * Claude Sonnet 4.5 context window: 200k tokens
 * Note: Verify actual context window size for this model
 */
export function isApproachingTokenLimit(
  messages: Message[],
  warningThreshold: number = 150000
): boolean {
  return estimateTokenCount(messages) > warningThreshold;
}
