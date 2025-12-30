import { OpenRouter } from '@openrouter/sdk';
import { getEnv } from '@/lib/security/validator';
import { DEFAULT_SYSTEM_PROMPT } from './system-prompt';
import type { Profile } from '@/lib/types/profile';
import { ChatGenerationParams, Message } from '@openrouter/sdk/models';

interface StreamChunk {
  choices: Array<{
    delta?: {
      content?: string;
    };
  }>;
}

/**
 * Initialize OpenRouter client with user's API key or fallback to env
 */
function createOpenRouterClient(apiKey?: string) {
  const env = getEnv();

  // Use user's API key if provided, otherwise use environment variable
  const effectiveApiKey = apiKey || env.OPENROUTER_API_KEY;

  if (!effectiveApiKey) {
    throw new Error(
      'No API key available. Please add your OpenRouter API key in profile settings.'
    );
  }

  return new OpenRouter({
    apiKey: effectiveApiKey,
    httpReferer: env.OPENROUTER_APP_URL,
    xTitle: env.OPENROUTER_APP_NAME,
  });
}

export async function streamChatCompletionWithProfile(
  messages: Message[],
  profile?: Profile
): Promise<ReadableStream> {
  // Use profile's API key if available
  const client = createOpenRouterClient(profile?.apiKey);
  const env = getEnv();

  // Use profile settings if available, otherwise fall back to env
  const systemPrompt =
    profile?.systemPrompt === 'custom' && profile?.customSystemPrompt
      ? profile.customSystemPrompt
      : DEFAULT_SYSTEM_PROMPT;

  const messagesWithSystem: Array<Message> = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  // Build parameters - using any to bypass type issues with the SDK
  const params: ChatGenerationParams & {
    top_k?: number;
    repetition_penalty?: number;
    min_p?: number;
    top_a?: number;
    reasoning?: {
      effort: 'low' | 'medium' | 'high' | 'xhigh' | 'minimal' | 'none';
    };
  } = {
    model: profile?.model || env.OPENROUTER_MODEL,
    messages: messagesWithSystem,
    stream: true,

    // Core sampling parameters
    temperature: profile?.temperature ?? env.OPENROUTER_TEMPERATURE,
    topP: profile?.topP ?? env.OPENROUTER_TOP_P,

    // Penalty parameters
    frequencyPenalty:
      profile?.frequencyPenalty ?? env.OPENROUTER_FREQUENCY_PENALTY,
    presencePenalty:
      profile?.presencePenalty ?? env.OPENROUTER_PRESENCE_PENALTY,

    // Additional sampling parameters
    top_k: profile?.topK ?? env.OPENROUTER_TOP_K,
    repetition_penalty:
      profile?.repetitionPenalty ?? env.OPENROUTER_REPETITION_PENALTY,
    min_p: profile?.minP ?? env.OPENROUTER_MIN_P,
    top_a: profile?.topA ?? env.OPENROUTER_TOP_A,

    // Max tokens
    ...((profile?.maxTokens || env.OPENROUTER_MAX_TOKENS) > 0 && {
      max_tokens: profile?.maxTokens || env.OPENROUTER_MAX_TOKENS,
    }),

    // Reasoning parameters
    ...((profile?.enableReasoning ?? env.OPENROUTER_ENABLE_REASONING) && {
      reasoning: {
        effort: profile?.reasoningEffort || env.OPENROUTER_REASONING_EFFORT,
      },
    }),
  };

  // Type assertion to work around SDK type issues
  const stream = (await client.chat.send(params)) as AsyncIterable<StreamChunk>;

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

/**
 * Stream chat completion from OpenRouter
 * Returns a ReadableStream that can be piped to Response
 */
export async function streamChatCompletion(
  messages: Message[]
): Promise<ReadableStream> {
  return streamChatCompletionWithProfile(messages);
}
