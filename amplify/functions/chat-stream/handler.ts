/* eslint-disable @typescript-eslint/no-explicit-any */
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { OpenRouter } from '@openrouter/sdk';

// Global declaration for Lambda streaming
declare const awslambda: {
  streamifyResponse: (handler: any) => any;
  HttpResponseStream: {
    from: (stream: any, metadata: any) => any;
  };
};

interface Message {
  role: 'user' | 'assistant' | 'system';
  content:
    | string
    | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

interface Profile {
  apiKey?: string;
  model?: string;
  temperature?: number;
  topP?: number;
  chatMemory?: number;
  customSystemPrompt?: string;
  maxTokens?: number;
  topK?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  repetitionPenalty?: number;
  minP?: number;
  topA?: number;
  enableReasoning?: boolean;
  reasoningEffort?: 'low' | 'medium' | 'high' | 'xhigh';
}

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
      console.log('Received event:', JSON.stringify(event));

      const body: RequestBody = JSON.parse(event.body || '{}');
      const { messages, profile } = body;

      if (!messages || !Array.isArray(messages)) {
        responseStream.write(
          JSON.stringify({
            error: 'Invalid request: messages array required',
          }),
        );
        responseStream.end();
        return;
      }

      // Basic secret detection
      const hasSecrets = messages.some((msg) => {
        if (typeof msg.content === 'string') {
          return /sk-[a-zA-Z0-9]{20,}/i.test(msg.content);
        }
        if (Array.isArray(msg.content)) {
          // Check only text parts for secrets
          return msg.content.some(
            (part) =>
              part.type === 'text' &&
              typeof part.text === 'string' &&
              /sk-[a-zA-Z0-9]{20,}/i.test(part.text),
          );
        }
        return false;
      });

      if (hasSecrets) {
        responseStream.write(
          JSON.stringify({
            error: 'SECRET_DETECTED',
            message: 'Security warning: API keys detected in message',
          }),
        );
        responseStream.end();
        return;
      }

      const apiKey = profile?.apiKey || process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        console.error('No API key provided');
        responseStream.write(
          JSON.stringify({
            error: 'NO_API_KEY',
            message: 'No API key provided',
          }),
        );
        responseStream.end();
        return;
      }

      console.log('Creating OpenRouter client...');
      const client = new OpenRouter({
        apiKey,
        httpReferer:
          process.env.OPENROUTER_APP_URL || 'https://vaultmind.arciniega.io',
        xTitle: process.env.OPENROUTER_APP_NAME || 'Vaultmind',
      });

      const maxMessages = profile?.chatMemory || 12;
      const windowedMessages = messages.slice(-maxMessages);

      const systemPrompt =
        profile?.customSystemPrompt || 'You are a helpful AI assistant.';

      const messagesWithSystem = [
        { role: 'system' as const, content: systemPrompt },
        ...windowedMessages,
      ];

      const params: any = {
        model: profile?.model || 'anthropic/claude-sonnet-4.5',
        messages: messagesWithSystem,
        stream: true,
        temperature: profile?.temperature ?? 1,
        top_p: profile?.topP ?? 1,
        ...(profile?.maxTokens && { max_tokens: profile.maxTokens }),
      };

      console.log('Sending request to OpenRouter...');
      const stream = await client.chat.send(params);

      console.log('Streaming response...');
      for await (const chunk of stream as any) {
        const content = chunk.choices?.[0]?.delta?.content;

        if (content) {
          const data = JSON.stringify({ content, done: false });
          responseStream.write(`data: ${data}\n\n`);
        }
      }

      const doneData = JSON.stringify({ content: '', done: true });
      responseStream.write(`data: ${doneData}\n\n`);

      responseStream.end();
      console.log('Stream completed successfully');
    } catch (error) {
      console.error('Chat stream error:', error);

      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      try {
        responseStream.write(
          JSON.stringify({
            error: 'STREAM_ERROR',
            message: errorMessage,
          }),
        );
      } catch (writeError) {
        console.error('Error writing error response:', writeError);
      }

      responseStream.end();
    }
  },
);
