import { describe, it, expect } from 'vitest';
import { sanitizeError, redactSecrets, createUserError } from '../sanitizer';

describe('Sanitizer', () => {
  describe('sanitizeError', () => {
    it('should sanitize Error objects', () => {
      const error = new Error(
        'Database connection failed at /home/user/app.ts:42'
      );
      const sanitized = sanitizeError(error);

      expect(sanitized).not.toContain('/home/user/app.ts');
      expect(sanitized).toContain('[path]');
      expect(sanitized).toContain('Database connection failed');
    });

    it('should handle string errors', () => {
      const sanitized = sanitizeError('Simple error message');
      expect(sanitized).toBe('Simple error message');
    });

    it('should redact secrets in errors', () => {
      const error = new Error('Failed with key sk-1234567890abcdefghij');
      const sanitized = sanitizeError(error);

      expect(sanitized).not.toContain('sk-1234567890abcdefghij');
      expect(sanitized).toContain('REDACTED');
    });

    it('should handle unknown error types', () => {
      const sanitized = sanitizeError({ weird: 'object' });
      expect(sanitized).toBe('An unexpected error occurred');
    });
  });

  describe('redactSecrets', () => {
    it('should redact API keys', () => {
      const text = 'Error: Invalid key sk-1234567890abcdefghijklmnopqrstuvwxyz';
      const redacted = redactSecrets(text);

      expect(redacted).not.toContain('sk-1234567890abcdefghijklmnopqrstuvwxyz');
      expect(redacted).toContain('REDACTED');
    });

    it('should not modify clean text', () => {
      const text = 'This is a clean error message';
      const redacted = redactSecrets(text);

      expect(redacted).toBe(text);
    });

    it('should redact multiple secrets', () => {
      // Use realistic-length secrets that match our patterns
      const text =
        'Key1: sk-1234567890abcdefghijklmno and Key2: ghp_1234567890abcdefghijklmnopqrstuvwxyz';
      const redacted = redactSecrets(text);

      expect(redacted).toContain('REDACTED');
      expect(redacted).not.toContain('sk-1234567890abcdefghijklmno');
      expect(redacted).not.toContain(
        'ghp_1234567890abcdefghijklmnopqrstuvwxyz'
      );
    });
  });

  describe('createUserError', () => {
    it('should create error object with sanitized message', () => {
      const error = createUserError('Error at /path/to/file.ts', 'TEST_ERROR');

      expect(error.error).toContain('[path]');
      expect(error.code).toBe('TEST_ERROR');
    });

    it('should redact secrets in details', () => {
      const error = createUserError(
        'Something failed',
        'ERROR',
        'Details: sk-1234567890abcdefghijklmnopqrstuvwxyz'
      );

      expect(error.details).not.toContain(
        'sk-1234567890abcdefghijklmnopqrstuvwxyz'
      );
      expect(error.details).toContain('REDACTED');
    });
  });
});
