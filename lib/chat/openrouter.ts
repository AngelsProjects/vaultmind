import type { ChatRequest } from './protocol';
import { readEventData } from './sse';

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

const SYSTEM_PROMPT = `You are a careful software engineering assistant. Answer in the language of the user, concisely, using Markdown.

Secrets in the user's messages were replaced with placeholders such as [GITHUB_TOKEN_1] before reaching you. The same placeholder always stands for the same value. Use placeholders as they are, never guess the original values, and never ask for them.`;

/** An error whose message is safe to show: it never contains provider output. */
export class ChatError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function errorFor(status: number): ChatError {
  switch (status) {
    case 401:
      return new ChatError('OpenRouter rejected this API key. Check it in Settings.', 401);
    case 402:
      return new ChatError('This OpenRouter account does not have enough credit.', 402);
    case 429:
      return new ChatError('OpenRouter is limiting requests for this key. Wait a moment and send again.', 429);
    default:
      return new ChatError('OpenRouter could not answer. Try again or pick another model.', 502);
  }
}

function parseChunk(data: string): { text?: string; failed: boolean } {
  try {
    const chunk = JSON.parse(data);
    const text = chunk?.choices?.[0]?.delta?.content;
    return {
      failed: Boolean(chunk?.error),
      ...(typeof text === 'string' && { text }),
    };
  } catch {
    return { failed: true };
  }
}

/** Resolves once OpenRouter accepts the request; the returned stream yields text. */
export async function streamOpenRouterReply(
  { model, messages }: ChatRequest,
  apiKey: string,
  signal: AbortSignal,
): Promise<AsyncGenerator<string>> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Vaultmind',
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    }),
    signal,
  });
  if (!response.ok || !response.body) {
    await response.body?.cancel();
    throw errorFor(response.status);
  }
  return readReply(response.body);
}

async function* readReply(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  for await (const data of readEventData(body)) {
    if (data === '[DONE]') return;
    const { text, failed } = parseChunk(data);
    if (failed) throw errorFor(502);
    if (text) yield text;
  }
  throw errorFor(502);
}
