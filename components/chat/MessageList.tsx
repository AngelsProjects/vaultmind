'use client';

import { useEffect, useRef } from 'react';
import type { Message as MessageType } from '@/lib/types/chat';
import { Message } from './Message';

interface MessageListProps {
  messages: MessageType[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className='h-full flex items-center justify-center p-8'>
        <div className='text-center max-w-md'>
          <h2 className='text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100'>
            Welcome to Vaultmind
          </h2>
          <p className='text-gray-600 dark:text-gray-400 mb-6'>
            A privacy-first AI workspace for software engineering. Start a
            conversation below.
          </p>
          <div className='text-sm text-gray-500 dark:text-gray-500 space-y-2'>
            <p>🔒 No conversation history is stored</p>
            <p>🚫 No prompts or responses are logged</p>
            <p>💾 All context exists only in browser memory</p>
            <p>🔑 API keys are never exposed to the client</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className='h-full overflow-y-auto px-4 py-6 space-y-6'>
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}

      {isLoading && (
        <div className='flex items-center gap-2 text-gray-500 dark:text-gray-400'>
          <div className='flex gap-1'>
            <span
              className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'
              style={{ animationDelay: '0ms' }}
            />
            <span
              className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'
              style={{ animationDelay: '150ms' }}
            />
            <span
              className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'
              style={{ animationDelay: '300ms' }}
            />
          </div>
          <span className='text-sm'>Thinking...</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
