import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from 'aws-lambda';
import { streamChatCompletionWithProfile } from '../../lib/ai/openrouter';
import { validateChatRequest } from '../../lib/security/validator';
import { detectSecretsInMessages } from '../../lib/security/secret-detector';

export const handler = awslambda.streamifyResponse(
  async (event: APIGatewayProxyEventV2, responseStream) => {
    try {
      const body = JSON.parse(event.body || '{}');
      const { messages, profile } = body;

      // Validation
      const validated = validateChatRequest({ messages });
      const secretMatches = detectSecretsInMessages(
        validated.messages.filter(
          (message) => message.role === 'user' || message.role === 'system'
        )
      );

      if (secretMatches.length > 0) {
        const error = JSON.stringify({
          error: 'SECRET_DETECTED',
          message: 'Security warning: API keys detected',
        });
        responseStream.write(error);
        responseStream.end();
        return;
      }

      // Stream response
      const stream = await streamChatCompletionWithProfile(messages, profile);
      const reader = stream.getReader();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        responseStream.write(value);
      }

      responseStream.end();
    } catch (error) {
      console.error('Chat stream error:', error);
      const errorResponse = JSON.stringify({
        error: 'INTERNAL_ERROR',
        message: 'An error occurred',
      });
      responseStream.write(errorResponse);
      responseStream.end();
    }
  }
);
