/**
 * Simple encryption/decryption for API keys in localStorage
 * Note: This provides obfuscation, not military-grade security.
 * For production, consider more robust solutions.
 */

const ENCRYPTION_KEY = 'vaultmind-api-key-encryption';

/**
 * Encrypt a string using base64 encoding with a simple XOR cipher
 */
export function encryptApiKey(apiKey: string): string {
  if (!apiKey) return '';

  try {
    const encrypted = Array.from(apiKey)
      .map((char, i) => {
        const keyChar = ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length);
        return String.fromCharCode(char.charCodeAt(0) ^ keyChar);
      })
      .join('');

    return btoa(encrypted);
  } catch (error) {
    console.error('Encryption error:', error);
    return '';
  }
}

/**
 * Decrypt an encrypted API key
 */
export function decryptApiKey(encryptedKey: string): string {
  if (!encryptedKey) return '';

  try {
    const decoded = atob(encryptedKey);
    return Array.from(decoded)
      .map((char, i) => {
        const keyChar = ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length);
        return String.fromCharCode(char.charCodeAt(0) ^ keyChar);
      })
      .join('');
  } catch (error) {
    console.error('Decryption error:', error);
    return '';
  }
}

/**
 * Validate OpenRouter API key format
 */
export function validateApiKey(apiKey: string): boolean {
  if (!apiKey) return false;

  // OpenRouter keys typically start with 'sk-or-'
  const openRouterKeyPattern = /^sk-or-v1-[a-f0-9]{64}$/i;

  return openRouterKeyPattern.test(apiKey.trim());
}

/**
 * Mask API key for display (show only first/last 4 chars)
 */
export function maskApiKey(apiKey: string): string {
  if (!apiKey || apiKey.length < 12) return '••••••••';

  const first = apiKey.substring(0, 8);
  const last = apiKey.substring(apiKey.length - 4);

  return `${first}${'•'.repeat(20)}${last}`;
}
