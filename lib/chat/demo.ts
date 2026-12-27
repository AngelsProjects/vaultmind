import type { ChatMessage } from './protocol';

const CHUNK_SIZE = 12;
const CHUNK_DELAY_MS = 12;

/** A fence longer than any run of backticks inside, so the text cannot close it. */
function fenced(text: string): string {
  const longest = Math.max(
    2,
    ...Array.from(text.matchAll(/`+/g), ([run]) => run.length),
  );
  const fence = '`'.repeat(longest + 1);
  return `${fence}text\n${text}\n${fence}`;
}

export function demoReply(messages: ChatMessage[]): string {
  const received = messages.at(-1)?.content ?? '';
  const placeholders = new Set(received.match(/\[[A-Z][A-Z_]*_\d+\]/g));
  const verdict =
    placeholders.size === 0
      ? 'It had no secrets to mask.'
      : `It had ${placeholders.size} masked ${
          placeholders.size === 1 ? 'secret' : 'secrets'
        }: ${[...placeholders].map((p) => `\`${p}\``).join(', ')}. The original values never left your browser.`;

  return `This is a demo reply, written without calling any AI model.\n\nHere is your message exactly as the server received it:\n\n${fenced(received)}\n\n${verdict}`;
}

export async function* streamDemoReply(
  messages: ChatMessage[],
): AsyncGenerator<string> {
  const reply = demoReply(messages);
  for (let i = 0; i < reply.length; i += CHUNK_SIZE) {
    yield reply.slice(i, i + CHUNK_SIZE);
    await new Promise((resolve) => setTimeout(resolve, CHUNK_DELAY_MS));
  }
}
