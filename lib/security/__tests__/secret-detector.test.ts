import { describe, it, expect } from 'vitest';
import {
  detectSecretsInText,
  detectSecretsInMessages,
  containsSecrets,
} from '../secret-detector';

describe('Secret Detector', () => {
  describe('detectSecretsInText', () => {
    it('should detect OpenAI API keys', () => {
      const text = 'My API key is sk-1234567890abcdefghij';
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.type).toBe('openai_api_key');
    });

    it('should detect OpenRouter API keys', () => {
      const text = 'Use this key: sk-or-v1-1234567890abcdefghij';
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.type).toBe('openrouter_api_key');
    });

    it('should detect GitHub tokens', () => {
      const text = 'Token: ghp_1234567890abcdefghijklmnopqrstuvwxyz';
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.type).toBe('github_token');
    });

    it('should detect AWS access keys', () => {
      const text = 'AWS key: AKIAIOSFODNN7EXAMPLE';
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.type).toBe('aws_access_key');
    });

    it('should detect JWT tokens', () => {
      const text =
        'JWT: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.type).toBe('jwt');
    });

    it('should detect private keys', () => {
      const text = '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBg';
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.type).toBe('private_key');
    });

    it('should not flag normal code', () => {
      const text = `
        const apiKey = process.env.API_KEY;
        function getToken() {
          return 'not-a-real-token';
        }
      `;
      const matches = detectSecretsInText(text);

      expect(matches).toHaveLength(0);
    });

    it('should detect multiple secrets in one text', () => {
      const text = `
        OpenAI: sk-1234567890abcdefghij
        GitHub: ghp_abcdefghijklmnopqrstuvwxyz1234567890
      `;
      const matches = detectSecretsInText(text);

      expect(matches.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('detectSecretsInMessages', () => {
    it('should detect secrets across multiple messages', () => {
      const messages = [
        { content: 'Hello, how are you?' },
        { content: 'My API key is sk-1234567890abcdefghij' },
        { content: 'Thanks!' },
      ];

      const matches = detectSecretsInMessages(messages);

      expect(matches).toHaveLength(1);
      expect(matches[0]?.messageIndex).toBe(1);
    });

    it('should track message index correctly', () => {
      const messages = [
        { content: 'First message with sk-1234567890abcdefghij' },
        { content: 'Second message' },
        {
          content:
            'Third message with ghp_abcdefghijklmnopqrstuvwxyz1234567890',
        },
      ];

      const matches = detectSecretsInMessages(messages);

      expect(matches).toHaveLength(2);
      expect(matches[0]?.messageIndex).toBe(0);
      expect(matches[1]?.messageIndex).toBe(2);
    });
  });

  describe('containsSecrets', () => {
    it('should return true for text with secrets', () => {
      const text = 'API key: sk-1234567890abcdefghij';
      expect(containsSecrets(text)).toBe(true);
    });

    it('should return false for clean text', () => {
      const text = 'This is a normal message about API design';
      expect(containsSecrets(text)).toBe(false);
    });
  });
});
