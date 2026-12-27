import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ChatRequest } from '@/lib/chat/protocol';
import { FAKE } from '@/lib/redaction/fixtures';
import { Workspace } from './Workspace';

const fetchMock = vi.fn<typeof fetch>();

const reply = (text: string) =>
  new Response(
    `data: ${JSON.stringify({ type: 'delta', text })}\n\ndata: {"type":"done"}\n\n`,
  );

const sentBody = (call = 0): ChatRequest =>
  JSON.parse(fetchMock.mock.calls[call]![1]!.body as string);

const draft = () => screen.getByLabelText('Your message');

async function submit(text: string) {
  const user = userEvent.setup();
  await user.click(draft());
  await user.paste(text);
  await user.keyboard('{Enter}');
  return user;
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  localStorage.clear();
});

it('previews the masked message and sends exactly that', async () => {
  fetchMock.mockResolvedValue(reply('All good'));
  const user = userEvent.setup();
  render(<Workspace />);

  await user.click(draft());
  await user.paste(`Is ${FAKE.github} valid?`);
  expect(screen.getByTestId('preview')).toHaveTextContent('Is GitHub token 1 valid?');
  expect(screen.getByText('1 secret masked')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Send masked' }));
  expect(await screen.findByText('All good')).toBeInTheDocument();
  expect(sentBody()).toMatchObject({
    mode: 'demo',
    messages: [{ role: 'user', content: 'Is [GITHUB_TOKEN_1] valid?' }],
  });
  expect(document.body.innerHTML).not.toContain(FAKE.github);
});

it('masks secrets that come back in a reply before sending the history', async () => {
  fetchMock.mockResolvedValueOnce(reply(`Try ${FAKE.aws}`));
  fetchMock.mockResolvedValueOnce(reply('Second'));
  render(<Workspace />);
  await submit('One');
  await screen.findByText(`Try ${FAKE.aws}`);
  await submit('Two');
  await screen.findByText('Second');
  expect(sentBody(1).messages.map((m) => m.content)).toEqual([
    'One',
    'Try [AWS_ACCESS_KEY_1]',
    'Two',
  ]);
});

it('shows why a message failed and sends it again', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ error: 'No credit' }, { status: 402 }));
  fetchMock.mockResolvedValueOnce(reply('Recovered'));
  render(<Workspace />);
  const user = await submit('Hello');
  expect(await screen.findByRole('alert')).toHaveTextContent('No credit');
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Recovered')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(sentBody(1).messages).toHaveLength(1);
});

it('keeps the API key out of browser storage and sends it only as a header', async () => {
  localStorage.setItem('vaultmind_profiles', '[{"encryptedApiKey":"old"}]');
  fetchMock.mockResolvedValue(reply('Live'));
  render(<Workspace />);
  expect(localStorage).toHaveLength(0);

  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Settings' }));
  const dialog = within(screen.getByRole('dialog'));
  await user.click(dialog.getByRole('radio', { name: /real model/ }));
  await user.type(dialog.getByLabelText('OpenRouter key'), 'wrong');
  await user.click(dialog.getByRole('button', { name: 'Save settings' }));
  expect(dialog.getByText(/should start with sk-or-/)).toBeInTheDocument();

  await user.clear(dialog.getByLabelText('OpenRouter key'));
  await user.type(dialog.getByLabelText('OpenRouter key'), FAKE.openrouter);
  await user.click(dialog.getByRole('button', { name: 'Save settings' }));
  await submit('Hi');
  await screen.findByText('Live');

  expect(fetchMock.mock.calls[0]![1]!.headers).toMatchObject({
    Authorization: `Bearer ${FAKE.openrouter}`,
  });
  expect(fetchMock.mock.calls[0]![1]!.body).not.toContain(FAKE.openrouter);
  expect(localStorage).toHaveLength(0);
  expect(sessionStorage).toHaveLength(0);
});

it('stops a reply and ignores what arrives later', async () => {
  let push = (_text: string) => {};
  fetchMock.mockImplementation(async (_url, init) => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        push = (text) =>
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`),
          );
        init!.signal!.addEventListener('abort', () => controller.error(init!.signal!.reason));
      },
    });
    return new Response(body);
  });
  render(<Workspace />);
  const user = await submit('Hello');
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  push('Partial');
  await screen.findByText('Partial');
  await user.click(draft());
  await user.paste('Unfinished');
  await user.click(screen.getByRole('button', { name: 'Stop' }));
  await screen.findByRole('button', { name: 'Send' });
  expect(screen.getByText('Partial')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(draft()).toHaveValue('Unfinished');
  expect(fetchMock).toHaveBeenCalledOnce();
});

it('keeps different secrets from different replies apart', async () => {
  const other = FAKE.aws.replace('Q7', 'Z9');
  fetchMock.mockResolvedValueOnce(reply(`Use ${FAKE.aws}`));
  fetchMock.mockResolvedValueOnce(reply(`Not ${other}`));
  fetchMock.mockResolvedValueOnce(reply('Third'));
  render(<Workspace />);
  await submit('One');
  await screen.findByText(`Use ${FAKE.aws}`);
  await submit('Two');
  await screen.findByText(`Not ${other}`);
  await submit('Three');
  await screen.findByText('Third');
  const contents = sentBody(2).messages.map((m) => m.content);
  expect(contents).toContain('Use [AWS_ACCESS_KEY_1]');
  expect(contents).toContain('Not [AWS_ACCESS_KEY_2]');
});
