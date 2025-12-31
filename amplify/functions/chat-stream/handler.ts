import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';

// Note: You'll need to copy these utility functions into the Lambda
// or bundle them properly. For now, let's inline the critical logic.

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
  systemPrompt?: string;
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

// Response streaming handler
export const handler = awslambda.streamifyResponse(
  async (
    event: APIGatewayProxyEventV2,
    responseStream: NodeJS.WritableStream,
    context: Context
  ) => {
    const metadata = {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    };

    responseStream = awslambda.HttpResponseStream.from(
      responseStream,
      metadata
    );

    try {
      // Parse request body
      const body: RequestBody = JSON.parse(event.body || '{}');
      const { messages, profile } = body;

      if (!messages || !Array.isArray(messages)) {
        responseStream.write(
          JSON.stringify({
            error: 'Invalid request: messages array required',
          })
        );
        responseStream.end();
        return;
      }

      // Basic secret detection (simplified for Lambda)
      const hasSecrets = messages.some((msg) => {
        const content = typeof msg.content === 'string' ? msg.content : '';
        return /sk-[a-zA-Z0-9]{20,}|sk-or-v1-[a-zA-Z0-9-]{20,}|sk-ant-[a-zA-Z0-9-]{20,}/i.test(
          content
        );
      });

      if (hasSecrets) {
        responseStream.write(
          JSON.stringify({
            error: 'SECRET_DETECTED',
            message: 'Security warning: API keys detected in message',
          })
        );
        responseStream.end();
        return;
      }

      // Import OpenRouter SDK
      const { OpenRouter } = await import('@openrouter/sdk');

      // Get API key
      const apiKey = profile?.apiKey || process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        responseStream.write(
          JSON.stringify({
            error: 'NO_API_KEY',
            message: 'No API key provided',
          })
        );
        responseStream.end();
        return;
      }

      // Initialize OpenRouter client
      const client = new OpenRouter({
        apiKey,
        httpReferer: process.env.OPENROUTER_APP_URL || 'https://vaultmind.app',
        xTitle: process.env.OPENROUTER_APP_NAME || 'Vaultmind',
      });

      // Apply context window (keep last N messages)
      const maxMessages = profile?.chatMemory || 12;
      const windowedMessages = messages.slice(-maxMessages);

      // Add system prompt
      const systemPrompt =
        profile?.customSystemPrompt || 'You are a helpful AI assistant.';

      const messagesWithSystem = [
        { role: 'system' as const, content: systemPrompt },
        ...windowedMessages,
      ];

      // Stream from OpenRouter
      const params = {
        model: profile?.model || 'anthropic/claude-sonnet-4.5',
        messages: messagesWithSystem,
        stream: true,
        temperature: profile?.temperature ?? 1,
        top_p: profile?.topP ?? 1,
        ...(profile?.maxTokens && { max_tokens: profile.maxTokens }),
      };

      const stream = await client.chat.send(params as any);

      // Stream chunks to client
      for await (const chunk of stream as any) {
        const content = chunk.choices?.[0]?.delta?.content;

        if (content) {
          const data = JSON.stringify({ content, done: false });
          responseStream.write(`data: ${data}\n\n`);
        }
      }

      // Send completion signal
      const doneData = JSON.stringify({ content: '', done: true });
      responseStream.write(`data: ${doneData}\n\n`);

      responseStream.end();
    } catch (error) {
      console.error('Chat stream error:', error);

      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      responseStream.write(
        JSON.stringify({
          error: 'STREAM_ERROR',
          message: errorMessage,
        })
      );
      responseStream.end();
    }
  }
);
