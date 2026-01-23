export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { validateChatRequest } from '@/lib/security/validator';
import { detectSecretsInMessages } from '@/lib/security/secret-detector';
import { createUserError, sanitizeError } from '@/lib/security/sanitizer';
import { /* applyContextWindow, */ transformMessagesForAPI } from '@/lib/ai/context';
// import { streamChatCompletionWithProfile } from '@/lib/ai/openrouter';
import { Profile } from '@/lib/types/profile';
import { Message } from '@/lib/types/chat';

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
      messages: Message[];
      profile?: Profile;
    };

    // 1. Transform UI messages to API messages (handling attachments)
    const apiMessages = transformMessagesForAPI(messages);

    // 2. Validate the transformed messages
    const validated = validateChatRequest({ messages: apiMessages });

    // Detect secrets in all messages
    const secretMatches = detectSecretsInMessages(
      validated.messages.filter(
        (message) => message.role === 'user' || message.role === 'system',
      ),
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
          `Found ${secretMatches.length} potential secret(s)`,
        ),
        { status: 400 },
      );
    }

    // Validate API key if provided by user
    if (profile?.apiKey) {
      // Basic validation - check if key looks valid
      if (!profile.apiKey.startsWith('sk-or-')) {
        return NextResponse.json(
          createUserError(
            'Invalid API key format. OpenRouter keys should start with "sk-or-"',
            'INVALID_API_KEY',
            'Please check your API key',
          ),
          { status: 400 },
        );
      }
    }

    // const maxMessages = profile?.chatMemory || 12;
   /*  const windowedMessages = applyContextWindow(
      apiMessages as Message[],
      maxMessages,
    ); */

   /*  // 3. Pass to OpenRouter
    const stream = await streamChatCompletionWithProfile(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      windowedMessages as any[],
      profile,
    ); */

    return new Response('Not implemented', {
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
          'Please check your message format',
        ),
        { status: 400 },
      );
    }

    // Handle all other errors
    console.error('Chat API error:', error);

    // Handle API key errors specifically
    if (error instanceof Error && error.message.includes('401')) {
      return NextResponse.json(
        createUserError(
          'Invalid or expired API key',
          'AUTHENTICATION_ERROR',
          'Please check your OpenRouter API key in profile settings',
        ),
        { status: 401 },
      );
    }

    return NextResponse.json(
      createUserError(
        sanitizeError(error),
        'INTERNAL_ERROR',
        'An error occurred while processing your request',
      ),
      { status: 500 },
    );
  }
}

/**
 * Reject all other HTTP methods
 */
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
