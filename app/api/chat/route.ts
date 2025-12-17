import { NextRequest, NextResponse } from 'next/server';
import { validateChatRequest } from '@/lib/security/validator';
import { detectSecretsInMessages } from '@/lib/security/secret-detector';
import { createUserError, sanitizeError } from '@/lib/security/sanitizer';
import { applyContextWindow } from '@/lib/ai/context';
import { streamChatCompletion } from '@/lib/ai/openrouter';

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
    // Parse and validate request body
    const body = await request.json();
    const validated = validateChatRequest(body);

    // Detect secrets in all messages
    const secretMatches = detectSecretsInMessages(validated.messages);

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

    // Apply context window (server-side safety check - 12 messages)
    const windowedMessages = applyContextWindow(validated.messages, 12);

    // Stream response from OpenRouter
    const stream = await streamChatCompletion(windowedMessages);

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
