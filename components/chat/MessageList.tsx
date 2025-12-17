'use client';

import { useEffect, useRef } from 'react';
import { AttachmentPreview } from './AttachmentPreview';
import { Message } from '@/lib/types/chatv2';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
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
    <div className='h-full overflow-y-auto px-4 py-6 space-y-6'>
      {messages.map((message) => {
        const isUser = message.role === 'user';
        const content =
          typeof message.content === 'string'
            ? message.content
            : message.content.text;
        const attachments =
          typeof message.content === 'object'
            ? message.content.attachments
            : [];

        return (
          <div
            key={message.id}
            className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-3 ${
                isUser
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
              }`}
            >
              {/* Attachments */}
              {attachments.length > 0 && (
                <div className='flex flex-wrap gap-2 mb-3'>
                  {attachments.map((attachment) => (
                    <AttachmentPreview
                      key={attachment.id}
                      attachment={attachment}
                    />
                  ))}
                </div>
              )}

              {/* Text content */}
              {content && (
                <div className='prose prose-sm dark:prose-invert max-w-none'>
                  <p className='whitespace-pre-wrap wrap-break-word m-0'>
                    {content}
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {isLoading && (
        <div className='flex justify-start'>
          <div className='bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-3'>
            <div className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
              <div className='flex gap-1'>
                <div className='w-2 h-2 bg-current rounded-full animate-bounce' />
                <div className='w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.2s]' />
                <div className='w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.4s]' />
              </div>
              <span className='text-sm'>Thinking...</span>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
