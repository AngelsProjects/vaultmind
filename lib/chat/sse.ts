/** Yields the `data` payload of each server-sent event, however the bytes are split. */
export async function* readEventData(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let isFinished = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = done ? '' : (lines.pop() ?? '');
      for (const line of lines) {
        if (line.startsWith('data:')) yield line.slice(5).trim();
      }
      if (done) {
        isFinished = true;
        return;
      }
    }
  } finally {
    // When the consumer stops early, do not leave the connection open.
    if (!isFinished) await reader.cancel().catch(() => {});
  }
}
