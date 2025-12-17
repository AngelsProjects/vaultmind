'use client';

import { useState, useRef } from 'react';
import type { Message } from '@/lib/types/chat';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ClearButton } from './ClearButton';
import { parseSSEStream } from '@/lib/ai/streaming';

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Apply client-side sliding window (20 messages)
  const applyWindow = (msgs: Message[]): Message[] => {
    const MAX_MESSAGES = 20;
    if (msgs.length <= MAX_MESSAGES) return msgs;
    return msgs.slice(-MAX_MESSAGES);
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    // Add user message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => applyWindow([...prev, userMessage]));
    setError(null);
    setIsLoading(true);

    // Prepare messages for API (apply window before sending)
    const windowedMessages = applyWindow([...messages, userMessage]);
    const apiMessages = windowedMessages.map(({ role, content }) => ({
      role,
      content,
    }));

    // Create abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Request failed');
      }

      // Create assistant message that will be updated with streamed content
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Process SSE stream
      let fullContent = '';

      for await (const chunk of parseSSEStream(response)) {
        if (chunk.done) {
          break;
        }

        fullContent += chunk.content;

        // Update the assistant message with accumulated content
        setMessages((prev) => {
          const updated = [...prev];
          const lastMessage = updated[updated.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.content = fullContent;
          }
          return updated;
        });
      }
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request cancelled');
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred');
      }

      // Remove the empty assistant message if error occurred
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        if (
          lastMessage &&
          lastMessage.role === 'assistant' &&
          !lastMessage.content
        ) {
          return prev.slice(0, -1);
        }
        return prev;
      });
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleClearConversation = () => {
    setMessages([]);
    setError(null);
  };

  const handleCancelRequest = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return (
    <div className='flex-1 flex flex-col max-w-5xl mx-auto w-full'>
      {/* Messages area */}
      <div className='flex-1 overflow-hidden'>
        <MessageList messages={messages} isLoading={isLoading} />
      </div>

      {/* Error display */}
      {error && (
        <div className='px-4 py-2 bg-red-50 dark:bg-red-900/20 border-t border-red-200 dark:border-red-800'>
          <p className='text-sm text-red-600 dark:text-red-400'>⚠️ {error}</p>
        </div>
      )}

      {/* Input area */}
      <div className='border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-black'>
        <div className='px-4 py-3 flex items-end gap-2'>
          <MessageInput
            onSendMessage={handleSendMessage}
            disabled={isLoading}
            onCancel={isLoading ? handleCancelRequest : undefined}
          />
          <ClearButton
            onClear={handleClearConversation}
            disabled={isLoading || messages.length === 0}
            messageCount={messages.length}
          />
        </div>
      </div>
    </div>
  );
}
