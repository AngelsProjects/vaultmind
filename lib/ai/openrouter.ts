import { OpenRouter } from '@openrouter/sdk';
import { Message } from '@openrouter/sdk/models';
import { getEnv } from '@/lib/security/validator';
import { DEFAULT_SYSTEM_PROMPT } from './system-prompt';
import type { Profile } from '@/lib/types/profile';

export async function streamChatCompletionToNodeResponse(
  responseStream: NodeJS.WritableStream,
  messages: Message[],
  profile?: Profile,
) {
  const env = getEnv();
  const client = new OpenRouter({
    apiKey: profile?.apiKey || env.OPENROUTER_API_KEY,
    httpReferer: env.OPENROUTER_APP_URL,
    xTitle: env.OPENROUTER_APP_NAME,
  });

  const systemPrompt =
    profile?.systemPrompt === 'custom' && profile?.customSystemPrompt
      ? profile.customSystemPrompt
      : DEFAULT_SYSTEM_PROMPT;

  /* const data = await client.completions.generate({
    model: profile?.model || env.OPENROUTER_MODEL,
    prompt: systemPrompt,
    // messages: [{ role: 'system', content: systemPrompt }, ...messages],
    stream: true,
    temperature: profile?.temperature ?? env.OPENROUTER_TEMPERATURE,
    topP: profile?.topP ?? env.OPENROUTER_TOP_P,
    frequencyPenalty:
      profile?.frequencyPenalty ?? env.OPENROUTER_FREQUENCY_PENALTY,
    presencePenalty:
      profile?.presencePenalty ?? env.OPENROUTER_PRESENCE_PENALTY,
    maxTokens: profile?.maxTokens || env.OPENROUTER_MAX_TOKENS || undefined,
    // transforms: ['middle-out'],
    ...(profile?.enableReasoning && {
      reasoning: {
        effort: profile?.reasoningEffort || 'medium',
      },
    }),
  }); */

  const newStream = await client.chat.send({
    model: profile?.model || env.OPENROUTER_MODEL,
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    stream: true,
    temperature: profile?.temperature ?? env.OPENROUTER_TEMPERATURE,
    topP: profile?.topP ?? env.OPENROUTER_TOP_P,
    frequencyPenalty:
      profile?.frequencyPenalty ?? env.OPENROUTER_FREQUENCY_PENALTY,
    presencePenalty:
      profile?.presencePenalty ?? env.OPENROUTER_PRESENCE_PENALTY,
    maxTokens: profile?.maxTokens || env.OPENROUTER_MAX_TOKENS || undefined,
    // transforms: ['middle-out'],
    ...(profile?.enableReasoning && {
      reasoning: {
        effort: profile?.reasoningEffort || 'medium',
      },
    }),
  });

  /* // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stream = await (client.chat as any).completions.create({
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
    transforms: ['middle-out'],
    ...(profile?.enableReasoning && {
      reasoning: {
        effort: profile?.reasoningEffort || 'medium',
      },
    }),
  }); */

  console.log('Streaming response...');

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for await (const chunk of newStream) {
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
    responseStream.end();
    throw error;
  }
}
