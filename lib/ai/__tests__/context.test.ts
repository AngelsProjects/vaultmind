import { describe, it, expect } from 'vitest';
import {
  applyContextWindow,
  formatMessagesForAPI,
  estimateTokenCount,
  isApproachingTokenLimit,
} from '../context';
import type { Message, APIMessage } from '@/lib/types/chatv2';

describe('Context Management', () => {
  describe('applyContextWindow', () => {
    it('should keep all messages if under limit', () => {
      const messages: APIMessage[] = Array.from({ length: 10 }, (_, i) => ({
        role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
        content: `Message ${i}`,
      }));

      const windowed = applyContextWindow(messages, 20);
      expect(windowed).toHaveLength(10);
    });

    it('should keep only last N messages if over limit', () => {
      const messages: APIMessage[] = Array.from({ length: 30 }, (_, i) => ({
        role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
        content: `Message ${i}`,
      }));

      const windowed = applyContextWindow(messages, 20);
      expect(windowed).toHaveLength(20);
      expect(windowed[0]?.content).toBe('Message 10');
      expect(windowed[19]?.content).toBe('Message 29');
    });

    it('should handle custom window sizes', () => {
      const messages: APIMessage[] = Array.from({ length: 15 }, (_, i) => ({
        role: 'user' as const,
        content: `Message ${i}`,
      }));

      const windowed = applyContextWindow(messages, 5);
      expect(windowed).toHaveLength(5);
    });
  });

  describe('formatMessagesForAPI', () => {
    it('should remove id and timestamp fields', () => {
      const messages: Message[] = [
        {
          id: 'msg-1',
          role: 'user',
          content: 'Hello',
          timestamp: Date.now(),
        },
      ];

      const formatted = formatMessagesForAPI(messages);

      expect(formatted[0]).toEqual({
        role: 'user',
        content: 'Hello',
      });
      expect(formatted[0]).not.toHaveProperty('id');
      expect(formatted[0]).not.toHaveProperty('timestamp');
    });
  });

  describe('estimateTokenCount', () => {
    it('should estimate token count', () => {
      const messages: Message[] = [
        {
          id: '1',
          role: 'user',
          content: 'a'.repeat(100),
          timestamp: Date.now(),
        },
        {
          id: '2',
          role: 'assistant',
          content: 'b'.repeat(100),
          timestamp: Date.now(),
        },
      ];

      const count = estimateTokenCount(messages);
      expect(count).toBeGreaterThan(40);
      expect(count).toBeLessThan(60);
    });
  });

  describe('isApproachingTokenLimit', () => {
    it('should return false for small conversations', () => {
      const messages: Message[] = [
        {
          id: '1',
          role: 'user',
          content: 'Short message',
          timestamp: Date.now(),
        },
      ];

      expect(isApproachingTokenLimit(messages)).toBe(false);
    });

    it('should return true for very long conversations', () => {
      // 650,000 chars = ~162,500 tokens (well over 150k threshold)
      const messages: Message[] = [
        {
          id: '1',
          role: 'user',
          content: 'a'.repeat(650000),
          timestamp: Date.now(),
        },
      ];

      expect(isApproachingTokenLimit(messages)).toBe(true);
    });
  });
});
