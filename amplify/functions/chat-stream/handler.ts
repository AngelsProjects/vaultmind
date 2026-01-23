/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  createUserError,
  sanitizeError,
} from './../../../lib/security/sanitizer';
import { detectSecretsInMessages } from './../../../lib/security/secret-detector';
import { validateChatRequest } from './../../../lib/security/validator';
import {
  transformMessagesForAPI,
  applyContextWindow,
} from './../../../lib/ai/context';
import { streamChatCompletionToNodeResponse } from './../../../lib/ai/openrouter';
import { Profile } from './../../../lib/types/profile';
import { Message } from './../../../lib/types/chat';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';

// Global declaration for Lambda streaming
declare const awslambda: {
  streamifyResponse: (handler: any) => any;
  HttpResponseStream: {
    from: (stream: any, metadata: any) => any;
  };
};

interface RequestBody {
  messages: Message[];
  profile?: Profile;
}

// Helper to create CORS headers
const getCorsHeaders = () => ({
  // 'Access-Control-Allow-Origin': '*',
  // 'Access-Control-Allow-Methods': 'POST, OPTIONS',
  // 'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  // 'Access-Control-Max-Age': '300',
});

// Handle OPTIONS preflight requests
export const handler = awslambda.streamifyResponse(
  async (event: APIGatewayProxyEventV2, responseStream: any) => {
    // Handle OPTIONS request for CORS preflight
    if (event.requestContext?.http?.method === 'OPTIONS') {
      const metadata = {
        statusCode: 200,
        headers: getCorsHeaders(),
      };
      responseStream = awslambda.HttpResponseStream.from(
        responseStream,
        metadata,
      );
      responseStream.end();
      return;
    }

    const metadata = {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        ...getCorsHeaders(),
      },
    };

    responseStream = awslambda.HttpResponseStream.from(
      responseStream,
      metadata,
    );

    try {
      const body: RequestBody = JSON.parse(event.body || '{}');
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

        responseStream.write(
          createUserError(
            `Security warning: Detected ${firstMatch.pattern} in message ${messageNum}. Please remove all API keys, tokens, and credentials before submitting.`,
            'SECRET_DETECTED',
            `Found ${secretMatches.length} potential secret(s)`,
          ),
          { status: 400 },
        );
        responseStream.end();
        return;
      }

      // Validate API key if provided by user
      if (profile?.apiKey) {
        // Basic validation - check if key looks valid
        if (!profile.apiKey.startsWith('sk-or-')) {
          responseStream.write(
            createUserError(
              'Invalid API key format. OpenRouter keys should start with "sk-or-"',
              'INVALID_API_KEY',
              'Please check your API key',
            ),
            { status: 400 },
          );
          responseStream.end();
          return;
        }
      }

      const maxMessages = profile?.chatMemory || 12;
      const windowedMessages = applyContextWindow(
        apiMessages as Message[],
        maxMessages,
      );

      // 3. Pass to OpenRouter
      await streamChatCompletionToNodeResponse(
        responseStream,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        windowedMessages as any[],
        profile,
      );
    } catch (error) {
      // Handle validation errors
      if (error && typeof error === 'object' && 'issues' in error) {
        responseStream.write(
          /*  */
          createUserError(
            'Invalid request format',
            'VALIDATION_ERROR',
            'Please check your message format',
          ),
          { status: 400 },
        );
        responseStream.end();
        return;
      }

      // Handle all other errors
      console.error('Chat API error:', error);

      // Handle API key errors specifically
      if (error instanceof Error && error.message.includes('401')) {
        responseStream.write(
          createUserError(
            'Invalid or expired API key',
            'AUTHENTICATION_ERROR',
            'Please check your OpenRouter API key in profile settings',
          ),
          { status: 401 },
        );
        responseStream.end();
        return;
      }

      responseStream.write(
        createUserError(
          sanitizeError(error),
          'INTERNAL_ERROR',
          'An error occurred while processing your request',
        ),
        { status: 500 },
      );
      responseStream.end();
    }
  },
);
