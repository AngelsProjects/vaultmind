import OpenAI from 'openai';
import type { ChatCompletionCreateParamsStreaming } from 'openai/resources/chat/completions';
import { getEnv } from '@/lib/security/validator';
import { SYSTEM_PROMPT } from './system-prompt';
import type { APIMessage, OpenRouterMessage } from '@/lib/types/chat';

/**
 * OpenRouter provider-specific parameters
 */
interface OpenRouterProviderParams {
  anthropic?: {
    reasoning_effort?: 'low' | 'medium' | 'high';
  };
}

/**
 * Extended parameters for OpenRouter (includes non-standard OpenAI params)
 */
interface OpenRouterExtendedParams extends ChatCompletionCreateParamsStreaming {
  top_k?: number;
  repetition_penalty?: number;
  min_p?: number;
  top_a?: number;
  provider?: OpenRouterProviderParams;
}

/**
 * Initialize OpenRouter client
 * Uses OpenAI SDK with OpenRouter base URL
 */
function createOpenRouterClient() {
  const env = getEnv();

  // Build default headers
  const headers: Record<string, string> = {
    'HTTP-Referer': env.OPENROUTER_APP_URL,
    'X-Title': env.OPENROUTER_APP_NAME,
  };

  // Add reasoning transform if enabled
  if (env.OPENROUTER_ENABLE_REASONING) {
    headers['X-OpenRouter-Transforms'] = 'reasoning';
  }

  return new OpenAI({
    apiKey: env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: headers,
  });
}

/**
 * Stream chat completion from OpenRouter
 * Returns a ReadableStream that can be piped to Response
 */
export async function streamChatCompletion(
  messages: APIMessage[]
): Promise<ReadableStream> {
  const client = createOpenRouterClient();
  const env = getEnv();

  // Inject system prompt
  const messagesWithSystem: OpenRouterMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages,
  ];

  // Build parameters object with OpenRouter-specific extensions
  const params: OpenRouterExtendedParams = {
    model: env.OPENROUTER_MODEL,
    messages: messagesWithSystem,
    stream: true,

    // Core sampling parameters
    temperature: env.OPENROUTER_TEMPERATURE,
    top_p: env.OPENROUTER_TOP_P,

    // Penalty parameters
    frequency_penalty: env.OPENROUTER_FREQUENCY_PENALTY,
    presence_penalty: env.OPENROUTER_PRESENCE_PENALTY,

    // Additional sampling parameters (OpenRouter-specific)
    top_k: env.OPENROUTER_TOP_K,
    repetition_penalty: env.OPENROUTER_REPETITION_PENALTY,
    min_p: env.OPENROUTER_MIN_P,
    top_a: env.OPENROUTER_TOP_A,

    // Max tokens (only if non-zero)
    ...(env.OPENROUTER_MAX_TOKENS > 0 && {
      max_tokens: env.OPENROUTER_MAX_TOKENS,
    }),
  };

  // Add reasoning parameters if enabled (provider-specific)
  if (env.OPENROUTER_ENABLE_REASONING) {
    params.provider = {
      anthropic: {
        reasoning_effort: env.OPENROUTER_REASONING_EFFORT,
      },
    };
  }

  const stream = await client.chat.completions.create(params);

  // Transform OpenAI stream to web ReadableStream
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;

          if (content) {
            const data = JSON.stringify({ content, done: false });
            controller.enqueue(new TextEncoder().encode(`data: ${data}\n\n`));
          }
        }

        // Send done signal
        const doneData = JSON.stringify({ content: '', done: true });
        controller.enqueue(new TextEncoder().encode(`data: ${doneData}\n\n`));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
