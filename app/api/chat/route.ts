import { NextRequest, NextResponse } from 'next/server';
import { validateChatRequest } from '@/lib/security/validator';
import { detectSecretsInMessages } from '@/lib/security/secret-detector';
import { createUserError, sanitizeError } from '@/lib/security/sanitizer';
import { applyContextWindow } from '@/lib/ai/context';
import { streamChatCompletionWithProfile } from '@/lib/ai/openrouter';
import { Profile } from '@/lib/types/profile';
import type { Message } from '@openrouter/sdk/models';

/**
 * POST /api/chat
 *
 * Accepts conversation history, validates it, checks for secrets,
 * and streams a response from OpenRouter.
 *
 * Request body:
 * {
 *   messages: [{ role: 'user' | 'assistant', content: string }]
 * }
 *
 * Response: Server-Sent Events stream
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, profile } = body as {
      messages: unknown;
      profile?: Profile;
    };

    const validated = validateChatRequest({ messages });

    // Detect secrets in all messages
    const secretMatches = detectSecretsInMessages(
      validated.messages.filter(
        (message) => message.role === 'user' || message.role === 'system'
      )
    );

    if (secretMatches.length > 0) {
      const firstMatch = secretMatches[0]!;
      const messageNum =
        firstMatch.messageIndex !== undefined
          ? firstMatch.messageIndex + 1
          : 'unknown';

      return NextResponse.json(
        createUserError(
          `Security warning: Detected ${firstMatch.pattern} in message ${messageNum}. Please remove all API keys, tokens, and credentials before submitting.`,
          'SECRET_DETECTED',
          `Found ${secretMatches.length} potential secret(s)`
        ),
        { status: 400 }
      );
    }

    // Use profile's chatMemory if available, otherwise default to 12
    const maxMessages = profile?.chatMemory || 12;
    const windowedMessages = applyContextWindow(
      validated.messages,
      maxMessages
    );

    // Type assertion to ensure compatibility with OpenRouter SDK
    const typedMessages = windowedMessages as Message[];

    // Stream response from OpenRouter
    const stream = await streamChatCompletionWithProfile(
      typedMessages,
      profile
    );

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    // Handle validation errors
    if (error && typeof error === 'object' && 'issues' in error) {
      return NextResponse.json(
        createUserError(
          'Invalid request format',
          'VALIDATION_ERROR',
          'Please check your message format'
        ),
        { status: 400 }
      );
    }

    // Handle all other errors
    console.error('Chat API error:', error);

    return NextResponse.json(
      createUserError(
        sanitizeError(error),
        'INTERNAL_ERROR',
        'An error occurred while processing your request'
      ),
      { status: 500 }
    );
  }
}

/**
 * Reject all other HTTP methods
 */
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
