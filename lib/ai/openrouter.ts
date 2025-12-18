import { OpenRouter } from '@openrouter/sdk';
import { getEnv } from '@/lib/security/validator';
import { CUSTOM_SYSTEM_PROMPT_V1 } from './system-prompt';
import type { APIMessage, OpenRouterMessage } from '@/lib/types/chatv2';

/**
 * Initialize OpenRouter client
 */
function createOpenRouterClient() {
  const env = getEnv();

  // The SDK may not support all these options, so we just use the basics
  return new OpenRouter({
    apiKey: env.OPENROUTER_API_KEY,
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
    { role: 'system', content: CUSTOM_SYSTEM_PROMPT_V1 },
    ...messages,
  ];

  // Build parameters - using any to bypass type issues with the SDK
  const params: unknown = {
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

    // Reasoning parameters
    ...(env.OPENROUTER_ENABLE_REASONING && {
      reasoning: {
        effort: env.OPENROUTER_REASONING_EFFORT,
      },
    }),

    // Site headers for OpenRouter
    headers: {
      'HTTP-Referer': env.OPENROUTER_APP_URL,
      'X-Title': env.OPENROUTER_APP_NAME,
    },
  };

  // Access the chat completions endpoint
  // @ts-expect-error - SDK types might not be fully exposed yet
  const stream = await client.chat.completions.create(params);

  // Transform OpenRouter stream to web ReadableStream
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
