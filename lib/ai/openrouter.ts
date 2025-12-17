import OpenAI from 'openai';
import { getEnv } from '@/lib/security/validator';
import { SYSTEM_PROMPT } from './system-prompt';
import type { APIMessage, OpenRouterMessage } from '@/lib/types/chat';

/**
 * Initialize OpenRouter client
 * Uses OpenAI SDK with OpenRouter base URL
 */
function createOpenRouterClient() {
  const env = getEnv();

  return new OpenAI({
    apiKey: env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': 'https://vaultmind.app',
      'X-Title': 'Vaultmind',
    },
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

  const stream = await client.chat.completions.create({
    model: env.OPENROUTER_MODEL,
    messages: messagesWithSystem,
    stream: true,
    temperature: 0.7,
    max_tokens: 4000,
  });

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
