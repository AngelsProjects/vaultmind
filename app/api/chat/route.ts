import { streamDemoReply } from '@/lib/chat/demo';
import { ChatError, streamOpenRouterReply } from '@/lib/chat/openrouter';
import {
  API_KEY_PATTERN,
  type ChatEvent,
  ChatRequestSchema,
  MAX_BODY_BYTES,
} from '@/lib/chat/protocol';
import { detectSecrets } from '@/lib/redaction/redact';

export const maxDuration = 300;

const NO_STORE = { 'Cache-Control': 'no-store, no-transform' };

const reject = (status: number, error: string) =>
  Response.json({ error }, { status, headers: NO_STORE });

/** Never forwards or logs the cause: it could contain part of a prompt or a key. */
const publicMessage = (error: unknown) =>
  error instanceof ChatError
    ? error.message
    : 'The reply could not be completed. Try again.';

function eventStream(reply: AsyncGenerator<string>, cancel: () => void) {
  const encoder = new TextEncoder();
  const encode = (event: ChatEvent) =>
    encoder.encode(`data: ${JSON.stringify(event)}\n\n`);

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reply.next();
        controller.enqueue(
          encode(done ? { type: 'done' } : { type: 'delta', text: value }),
        );
        if (done) controller.close();
      } catch (error) {
        controller.enqueue(
          encode({ type: 'error', message: publicMessage(error) }),
        );
        controller.close();
      }
    },
    cancel,
  });
}

/** Counts bytes as they arrive, because Content-Length can be missing or false. */
async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request): Promise<Response> {
  const body = await readBody(request);
  if (body === null) {
    return reject(413, 'This conversation is too long. Start a new one.');
  }

  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return reject(400, 'The request is not valid JSON.');
  }
  const parsed = ChatRequestSchema.safeParse(json);
  if (!parsed.success) return reject(400, 'The request is not valid.');
  const chat = parsed.data;

  // The browser already masked everything. This catches a client that did not.
  if (chat.messages.some(({ content }) => detectSecrets(content).length > 0)) {
    return reject(422, 'The message still contains a secret, so it was not sent.');
  }

  const abort = new AbortController();
  const signal = AbortSignal.any([request.signal, abort.signal]);
  let reply: AsyncGenerator<string>;

  if (chat.mode === 'demo') {
    reply = streamDemoReply(chat.messages);
  } else {
    const apiKey = request.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!apiKey || !API_KEY_PATTERN.test(apiKey)) {
      return reject(401, 'Add a valid OpenRouter key in Settings, or use demo mode.');
    }
    try {
      reply = await streamOpenRouterReply(chat, apiKey, signal);
    } catch (error) {
      const status = error instanceof ChatError ? error.status : 502;
      return reject(status, publicMessage(error));
    }
  }

  return new Response(eventStream(reply, () => abort.abort()), {
    headers: { ...NO_STORE, 'Content-Type': 'text/event-stream' },
  });
}
