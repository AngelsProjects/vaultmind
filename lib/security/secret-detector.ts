import type { SecretMatch } from '@/lib/types/chat';
import { Attachment, MessageContent, APIContent } from '../types/chatv2';

/**
 * Secret detection patterns
 * Each pattern targets common API keys, tokens, and credentials
 */
const SECRET_PATTERNS: Array<{
  type: string;
  pattern: RegExp;
  description: string;
}> = [
  {
    type: 'openai_api_key',
    pattern: /sk-[a-zA-Z0-9]{20,}/gi,
    description: 'OpenAI API Key',
  },
  {
    type: 'openrouter_api_key',
    pattern: /sk-or-v1-[a-zA-Z0-9-]{20,}/gi,
    description: 'OpenRouter API Key',
  },
  {
    type: 'anthropic_api_key',
    pattern: /sk-ant-[a-zA-Z0-9-]{20,}/gi,
    description: 'Anthropic API Key',
  },
  {
    type: 'github_token',
    pattern: /gh[pousr]_[A-Za-z0-9_]{36,}/gi,
    description: 'GitHub Token',
  },
  {
    type: 'aws_access_key',
    pattern: /AKIA[0-9A-Z]{16}/gi,
    description: 'AWS Access Key',
  },
  {
    type: 'aws_secret_key',
    pattern: /aws(.{0,20})?['\"][0-9a-zA-Z\/+]{40}['\"/]/gi,
    description: 'AWS Secret Key',
  },
  {
    type: 'private_key',
    pattern: /-----BEGIN[ A-Z]*PRIVATE KEY-----/gi,
    description: 'Private Key',
  },
  {
    type: 'jwt',
    pattern: /eyJ[A-Za-z0-9-_=]+\.eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*/gi,
    description: 'JWT Token',
  },
  {
    type: 'generic_api_key',
    pattern: /api[_-]?key['\"]?\s*[:=]\s*['\"]?[a-zA-Z0-9-_]{20,}['\"]?/gi,
    description: 'Generic API Key',
  },
  {
    type: 'bearer_token',
    pattern: /bearer\s+[a-zA-Z0-9\-._~+/]+=*/gi,
    description: 'Bearer Token',
  },
  {
    type: 'password',
    pattern: /password['\"]?\s*[:=]\s*['\"]?[^\s'\"]{8,}['\"]?/gi,
    description: 'Password',
  },
];

/**
 * Detect secrets in a single text string
 */
export function detectSecretsInText(text: string): SecretMatch[] {
  const matches: SecretMatch[] = [];

  for (const { type, pattern, description } of SECRET_PATTERNS) {
    const regex = new RegExp(pattern);
    let match;

    while ((match = regex.exec(text)) !== null) {
      matches.push({
        type,
        pattern: description,
        position: match.index,
      });
    }
  }

  return matches;
}

/**
 * Convert any content type to string for scanning
 * Supports both MessageContent (UI) and APIContent (API) formats
 */
function contentToString(
  content: MessageContent | APIContent | string
): string {
  if (typeof content === 'string') {
    return content;
  }

  // Check if it's MessageContent format (has 'text' and 'attachments')
  if ('text' in content && 'attachments' in content) {
    return content.text;
  }

  // It's APIContent format (array of content parts)
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (part.type === 'text') {
          return part.text;
        }
        return '';
      })
      .join(' ');
  }

  return '';
}

/**
 * Detect secrets across multiple messages
 * Returns matches with message index for better error reporting
 * Works with both MessageContent and APIContent formats
 */
export function detectSecretsInMessages(
  messages: Array<{ content: MessageContent | APIContent | string }>
): SecretMatch[] {
  const allMatches: SecretMatch[] = [];

  messages.forEach((message, index) => {
    const textContent = contentToString(message.content);
    const matches = detectSecretsInText(textContent);
    matches.forEach((match) => {
      allMatches.push({
        ...match,
        messageIndex: index,
      });
    });
  });

  return allMatches;
}

/**
 * Check if text contains any secrets (fast boolean check)
 */
export function containsSecrets(text: string): boolean {
  return SECRET_PATTERNS.some(({ pattern }) => pattern.test(text));
}

/**
 * Detect secrets in file attachments
 * Only scans text-based files
 */
export function detectSecretsInAttachment(
  attachment: Attachment
): SecretMatch[] {
  // Only scan text files
  if (
    !attachment.type.startsWith('text/') &&
    attachment.type !== 'application/json'
  ) {
    return [];
  }

  try {
    // Decode base64 to text
    const text = atob(attachment.data);
    const matches = detectSecretsInText(text);

    // Add file context to matches
    return matches.map((match) => ({
      ...match,
      context: `File: ${attachment.name}`,
    }));
  } catch (error) {
    console.error('Failed to scan attachment for secrets:', error);
    return [];
  }
}

/**
 * Detect secrets in message with attachments (UI format)
 */
export function detectSecretsInMessageContent(
  content: string | { text: string; attachments: Attachment[] }
): SecretMatch[] {
  if (typeof content === 'string') {
    return detectSecretsInText(content);
  }

  // Scan text
  const textMatches = detectSecretsInText(content.text);

  // Scan attachments
  const attachmentMatches = content.attachments.flatMap((attachment) =>
    detectSecretsInAttachment(attachment)
  );

  return [...textMatches, ...attachmentMatches];
}
