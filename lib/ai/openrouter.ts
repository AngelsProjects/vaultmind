// import { OpenRouter } from '@openrouter/sdk';
import { getEnv } from '@/lib/security/validator';
import { DEFAULT_SYSTEM_PROMPT } from './system-prompt';
import type { Profile } from '@/lib/types/profile';
import { Message } from '@openrouter/sdk/models';

/* interface StreamChunk {
  choices: Array<{
    delta?: {
      content?: string;
    };
  }>;
} */

/**
 * Initialize OpenRouter client with user's API key or fallback to env
 */
/* function createOpenRouterClient(apiKey?: string) {
  const env = getEnv();

  // Use user's API key if provided, otherwise use environment variable
  const effectiveApiKey = apiKey || env.OPENROUTER_API_KEY;

  if (!effectiveApiKey) {
    throw new Error(
      'No API key available. Please add your OpenRouter API key in profile settings.',
    );
  }

  return new OpenRouter({
    apiKey: effectiveApiKey,
    httpReferer: env.OPENROUTER_APP_URL,
    xTitle: env.OPENROUTER_APP_NAME,
  });
} */

/**
 * Manually stream from OpenRouter API to bypass SDK validation issues
 */
export async function streamChatCompletionWithProfile(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  messages: any[], // Use any[] to allow the transformed multi-modal structure
  profile?: Profile,
): Promise<ReadableStream> {
  const env = getEnv();
  const apiKey = profile?.apiKey || env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('No API key available.');
  }

  const systemPrompt =
    profile?.systemPrompt === 'custom' && profile?.customSystemPrompt
      ? profile.customSystemPrompt
      : DEFAULT_SYSTEM_PROMPT;

  // Construct the payload manually
  const payload = {
    model: profile?.model || env.OPENROUTER_MODEL,
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    stream: true,
    temperature: profile?.temperature ?? env.OPENROUTER_TEMPERATURE,
    top_p: profile?.topP ?? env.OPENROUTER_TOP_P,
    frequency_penalty:
      profile?.frequencyPenalty ?? env.OPENROUTER_FREQUENCY_PENALTY,
    presence_penalty:
      profile?.presencePenalty ?? env.OPENROUTER_PRESENCE_PENALTY,
    max_tokens: profile?.maxTokens || env.OPENROUTER_MAX_TOKENS || undefined,
    // OpenRouter specific extensions
    transforms: ['middle-out'],
    ...(profile?.enableReasoning && {
      reasoning: {
        effort: profile?.reasoningEffort || 'medium',
      },
    }),
  };

  const response = await fetch(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer':
          env.OPENROUTER_APP_URL || 'https://vaultmind.arciniega.io',
        'X-Title': env.OPENROUTER_APP_NAME || 'Vaultmind',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
  }

  return new ReadableStream({
    async start(controller) {
      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine || cleanLine === 'data: [DONE]') continue;
            if (cleanLine.startsWith('data: ')) {
              try {
                const json = JSON.parse(cleanLine.replace('data: ', ''));
                const content = json.choices?.[0]?.delta?.content || '';

                if (content) {
                  const data = JSON.stringify({ content, done: false });
                  controller.enqueue(
                    new TextEncoder().encode(`data: ${data}\n\n`),
                  );
                }
              } catch (e) {
                console.error('Error parsing SSE line', e);
              }
            }
          }
        }

        controller.enqueue(
          new TextEncoder().encode(
            `data: ${JSON.stringify({ content: '', done: true })}\n\n`,
          ),
        );
        controller.close();
      } catch (error) {
        controller.error(error);
      } finally {
        reader.releaseLock();
      }
    },
  });
}

/**
 * Stream chat completion from OpenRouter
 * Returns a ReadableStream that can be piped to Response
 */
export async function streamChatCompletion(
  messages: Message[],
): Promise<ReadableStream> {
  return streamChatCompletionWithProfile(messages);
}
