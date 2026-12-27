// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { readEventData } from './sse';

function streamOf(...chunks: Uint8Array[]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(chunk));
      controller.close();
    },
  });
}

const collect = (body: ReadableStream<Uint8Array>) =>
  Array.fromAsync(readEventData(body));

describe('readEventData', () => {
  it('gives the same events when every byte arrives on its own', async () => {
    const bytes = new TextEncoder().encode(
      ': keep-alive\n\ndata: {"t":"añ🔑"}\r\n\r\ndata: two\n\n',
    );
    const oneByOne = Array.from(bytes, (byte) => Uint8Array.of(byte));
    expect(await collect(streamOf(...oneByOne))).toEqual(['{"t":"añ🔑"}', 'two']);
  });

  it('keeps a last event that has no trailing newline', async () => {
    const bytes = new TextEncoder().encode('data: last');
    expect(await collect(streamOf(bytes))).toEqual(['last']);
  });

  it('cancels the source when the consumer stops early', async () => {
    const cancel = vi.fn();
    const body = new ReadableStream<Uint8Array>({
      pull: (controller) =>
        controller.enqueue(new TextEncoder().encode('data: x\n')),
      cancel,
    });
    for await (const data of readEventData(body)) {
      expect(data).toBe('x');
      break;
    }
    expect(cancel).toHaveBeenCalledOnce();
  });
});
