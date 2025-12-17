import { detectSecretsInText } from './secret-detector';

/**
 * Redact file paths from text
 */
function redactPaths(text: string): string {
  // Match file paths starting with / (but not followed by colon to avoid matching URLs)
  // Also match paths with line numbers like /path/file.ts:42
  return text.replace(/\/[^\s]+/g, '[path]');
}

/**
 * Sanitize error messages for safe display to users
 * Removes stack traces, internal paths, and sensitive data
 */
export function sanitizeError(error: unknown): string {
  if (typeof error === 'string') {
    // Redact paths and secrets from string errors
    const withoutPaths = redactPaths(error);
    return redactSecrets(withoutPaths);
  }

  if (error instanceof Error) {
    // Get the error message (may contain multiple lines)
    const lines = error.message.split('\n');

    // Take first line and redact paths
    let message = lines[0] ?? 'An error occurred';
    message = redactPaths(message);
    message = message.trim();

    return redactSecrets(message || 'An error occurred');
  }

  return 'An unexpected error occurred';
}

/**
 * Redact detected secrets from text
 * Replaces matched patterns with [REDACTED]
 */
export function redactSecrets(text: string): string {
  const matches = detectSecretsInText(text);

  if (matches.length === 0) {
    return text;
  }

  let redacted = text;

  // Sort matches by position (descending) to avoid index shifting
  matches.sort((a, b) => b.position - a.position);

  matches.forEach((match) => {
    const start = match.position;
    const end = start + 50; // Redact up to 50 chars after match
    redacted =
      redacted.slice(0, start) +
      `[REDACTED_${match.type.toUpperCase()}]` +
      redacted.slice(end);
  });

  return redacted;
}

/**
 * Create user-friendly error messages
 */
export function createUserError(
  message: string,
  code?: string,
  details?: string
): { error: string; code?: string; details?: string } {
  const result: { error: string; code?: string; details?: string } = {
    error: sanitizeError(message),
  };

  if (code !== undefined) {
    result.code = code;
  }

  if (details !== undefined) {
    result.details = redactSecrets(details);
  }

  return result;
}
