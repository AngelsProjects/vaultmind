'use client';

import type { Message as MessageType } from '@/lib/types/chat';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';

interface MessageProps {
  message: MessageType;
}

export function Message({ message }: MessageProps) {
  const isUser = message.role === 'user';

  const components: Components = {
    // Customize code blocks
    code({ className, children, ...props }) {
      const isInline = !className;

      return !isInline ? (
        <pre className='bg-gray-900 dark:bg-black text-gray-100 rounded p-3 overflow-x-auto my-2'>
          <code className={className} {...props}>
            {children}
          </code>
        </pre>
      ) : (
        <code
          className='bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded text-sm font-mono'
          {...props}
        >
          {children}
        </code>
      );
    },
    // Customize links
    a({ children, ...props }) {
      return (
        <a
          {...props}
          target='_blank'
          rel='noopener noreferrer'
          className='text-blue-600 dark:text-blue-400 underline hover:no-underline'
        >
          {children}
        </a>
      );
    },
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-3 ${
          isUser
            ? 'bg-blue-600 text-white dark:bg-blue-500'
            : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
        }`}
      >
        <div className='flex items-center gap-2 mb-1'>
          <span className='text-xs font-semibold opacity-75'>
            {isUser ? 'You' : 'Assistant'}
          </span>
        </div>

        {isUser ? (
          <div className='whitespace-pre-wrap wrap-break-word'>
            {message.content as string}
          </div>
        ) : (
          <div className='markdown prose-sm'>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
              {message.content as string}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
