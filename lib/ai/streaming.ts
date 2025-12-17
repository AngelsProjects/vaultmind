import type { StreamChunk } from '@/lib/types/chat';

/**
 * Parse Server-Sent Events stream
 * Used client-side to consume /api/chat responses
 */
export async function* parseSSEStream(
  response: Response
): AsyncGenerator<StreamChunk> {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('Response body is not readable');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);

          try {
            const parsed = JSON.parse(data) as StreamChunk;
            yield parsed;

            if (parsed.done) {
              return;
            }
          } catch {
            // Skip malformed chunks
            continue;
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
