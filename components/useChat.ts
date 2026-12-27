import { useEffect, useRef, useState } from 'react';
import type { ModelId } from '@/lib/chat/models';
import {
  type ChatEvent,
  type ChatMessage,
  type ChatRequest,
  MAX_MESSAGES,
} from '@/lib/chat/protocol';
import { readEventData } from '@/lib/chat/sse';
import { redact, type Segment, type Vault } from '@/lib/redaction/redact';

export interface Settings {
  mode: 'demo' | 'live';
  apiKey: string;
  model: ModelId;
}

/** User messages are stored already masked; the original text is not kept. */
export type ThreadMessage =
  | { id: string; role: 'user'; segments: Segment[]; text: string }
  | { id: string; role: 'assistant'; text: string };

const EMPTY_VAULT: Vault = new Map();

async function errorFrom(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === 'object' && 'error' in body) {
    return String(body.error);
  }
  return 'The server could not answer. Try again.';
}

export function useChat(settings: Settings) {
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [vault, setVault] = useState<Vault>(EMPTY_VAULT);
  const [isReplying, setIsReplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  async function requestReply(history: ThreadMessage[], currentVault: Vault) {
    const request = new AbortController();
    requestRef.current = request;
    setError(null);
    setIsReplying(true);

    const id = crypto.randomUUID();
    let text = '';
    // Replies are masked too: a model can invent something shaped like a key.
    let nextVault = currentVault;
    const outgoing: ChatMessage[] = [];
    for (const { role, text: original } of history.slice(-MAX_MESSAGES)) {
      const masked = redact(original, nextVault);
      nextVault = masked.vault;
      outgoing.push({ role, content: masked.text });
    }
    setVault(nextVault);
    const payload: ChatRequest = {
      mode: settings.mode,
      model: settings.model,
      messages: outgoing,
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(settings.mode === 'live' && {
            Authorization: `Bearer ${settings.apiKey}`,
          }),
        },
        body: JSON.stringify(payload),
        signal: request.signal,
      });
      if (!response.ok || !response.body) {
        throw new Error(await errorFrom(response));
      }

      let isComplete = false;
      for await (const data of readEventData(response.body)) {
        const event = JSON.parse(data) as ChatEvent;
        if (event.type === 'error') throw new Error(event.message);
        if (request.signal.aborted) return;
        if (event.type === 'done') {
          isComplete = true;
        } else {
          text += event.text;
          setMessages([...history, { id, role: 'assistant', text }]);
        }
      }
      if (!isComplete) throw new Error('The reply was cut off. Try again.');
    } catch (cause) {
      if (request.signal.aborted) return;
      setError(
        cause instanceof TypeError
          ? 'The server could not be reached. Check your connection and try again.'
          : (cause as Error).message,
      );
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setIsReplying(false);
      }
    }
  }

  function send(draft: string) {
    if (requestRef.current || !draft.trim()) return;
    const { segments, text, vault: nextVault } = redact(draft.trim(), vault);
    const history: ThreadMessage[] = [
      ...messages,
      { id: crypto.randomUUID(), role: 'user', segments, text },
    ];
    setMessages(history);
    void requestReply(history, nextVault);
  }

  function retry() {
    if (requestRef.current) return;
    const lastQuestion = messages.findLastIndex((m) => m.role === 'user');
    if (lastQuestion === -1) return;
    const history = messages.slice(0, lastQuestion + 1);
    setMessages(history);
    void requestReply(history, vault);
  }

  function stop() {
    requestRef.current?.abort();
  }

  function reset() {
    stop();
    setMessages([]);
    setVault(EMPTY_VAULT);
    setError(null);
  }

  return { messages, vault, isReplying, error, send, retry, stop, reset };
}
