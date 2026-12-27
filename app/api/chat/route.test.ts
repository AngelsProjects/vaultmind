// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_MODEL } from '@/lib/chat/models';
import type { ChatEvent } from '@/lib/chat/protocol';
import { readEventData } from '@/lib/chat/sse';
import { FAKE } from '@/lib/redaction/fixtures';
import { POST } from './route';

const fetchMock = vi.fn<typeof fetch>();

function ask(
  overrides: Record<string, unknown> = {},
  headers: Record<string, string> = {},
) {
  return POST(
    new Request('http://localhost/api/chat', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        mode: 'demo',
        model: DEFAULT_MODEL,
        messages: [{ role: 'user', content: 'Hello' }],
        ...overrides,
      }),
    }),
  );
}

const withKey = { Authorization: `Bearer ${FAKE.openrouter}` };

async function eventsOf(response: Response): Promise<ChatEvent[]> {
  const data = await Array.fromAsync(readEventData(response.body!));
  return data.map((d) => JSON.parse(d));
}

const textOf = (events: ChatEvent[]) =>
  events.map((e) => (e.type === 'delta' ? e.text : '')).join('');

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  // A key on the server must never be used, whatever the request looks like.
  vi.stubEnv('OPENROUTER_API_KEY', 'server-key-that-must-stay-unused');
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('demo mode', () => {
  it('echoes what it received without calling any service', async () => {
    const content = 'token=[SECRET_1] ```js```';
    const events = await eventsOf(
      await ask({ messages: [{ role: 'user', content }] }, withKey),
    );
    expect(textOf(events)).toContain(`\`\`\`\`text\n${content}\n\`\`\`\``);
    expect(textOf(events)).toContain('1 masked secret');
    expect(events.at(-1)).toEqual({ type: 'done' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('live mode', () => {
  it('refuses to answer without the visitor’s own key', async () => {
    const response = await ask({ mode: 'live' });
    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('streams the reply using only the visitor’s key', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        ': OPENROUTER PROCESSING\n\n' +
          'data: {"choices":[{"delta":{"content":"Hi "}}]}\n\n' +
          'data: {"choices":[{"delta":{"content":"there"}}]}\n\n' +
          'data: [DONE]\n\n',
      ),
    );
    const response = await ask({ mode: 'live' }, withKey);
    const events = await eventsOf(response);

    expect(textOf(events)).toBe('Hi there');
    expect(events.at(-1)).toEqual({ type: 'done' });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(init?.headers).toMatchObject(withKey);
    expect(JSON.stringify(init)).not.toContain('server-key');
  });

  it.each([
    [401, 401, 'rejected this API key'],
    [402, 402, 'enough credit'],
    [429, 429, 'limiting requests'],
    [500, 502, 'could not answer'],
  ])('explains a %i from OpenRouter without repeating its body', async (upstream, status, message) => {
    fetchMock.mockResolvedValue(new Response('internal detail', { status: upstream }));
    const response = await ask({ mode: 'live' }, withKey);
    const { error } = await response.json();
    expect(response.status).toBe(status);
    expect(error).toContain(message);
    expect(error).not.toContain('internal detail');
  });

  it('hides the cause when the network fails', async () => {
    fetchMock.mockRejectedValue(new Error(`failed with ${FAKE.openrouter}`));
    const response = await ask({ mode: 'live' }, withKey);
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain(FAKE.openrouter);
  });

  it.each([
    ['an error event', 'data: {"error":{"message":"detail"}}\n\n'],
    ['a reply that stops before [DONE]', 'data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n'],
  ])('reports %s instead of finishing normally', async (_name, body) => {
    fetchMock.mockResolvedValue(new Response(body));
    const events = await eventsOf(await ask({ mode: 'live' }, withKey));
    expect(events.at(-1)).toMatchObject({ type: 'error' });
    expect(JSON.stringify(events)).not.toContain('detail');
  });
});

describe('request checks', () => {
  it.each(['user', 'assistant'])('rejects an unmasked secret in a %s message', async (role) => {
    const response = await ask(
      {
        mode: 'live',
        messages: [
          { role, content: `use ${FAKE.github}` },
          { role: 'user', content: 'ok?' },
        ],
      },
      withKey,
    );
    expect(response.status).toBe(422);
    expect(await response.text()).not.toContain(FAKE.github);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown model', { model: 'someone/else' }],
    ['a system message', { messages: [{ role: 'system', content: 'x' }] }],
    ['no messages', { messages: [] }],
    ['no mode', { mode: undefined }],
  ])('rejects %s', async (_name, overrides) => {
    expect((await ask(overrides)).status).toBe(400);
  });

  it('rejects a body that is too large', async () => {
    const messages = [{ role: 'user', content: 'ñ'.repeat(260_000) }];
    expect((await ask({ messages })).status).toBe(413);
  });
});
