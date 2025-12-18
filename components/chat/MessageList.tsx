'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AttachmentPreview } from './AttachmentPreview';
import { Message } from '@/lib/types/chatv2';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiCpu, FiUser } from 'react-icons/fi';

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
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='h-full flex items-center justify-center p-8'
      >
        <div className='text-center max-w-2xl'>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className='w-20 h-20 bg-linear-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6'
          >
            <span className='text-white font-bold text-3xl'>V</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className='text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'
          >
            Welcome to Vaultmind
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className='text-gray-600 dark:text-gray-400 mb-8 text-lg'
          >
            A privacy-first AI workspace for software engineering. Start a
            conversation below.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400'
          >
            {[
              { icon: '🔒', text: 'No conversation history stored' },
              { icon: '🚫', text: 'No prompts or responses logged' },
              { icon: '💾', text: 'Memory-only conversations' },
              { icon: '🔑', text: 'API keys never exposed' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className='flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg'
              >
                <span className='text-2xl'>{item.icon}</span>
                <span>{item.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className='h-full overflow-y-auto px-4 py-6 space-y-6'>
      <AnimatePresence mode='popLayout'>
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
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 ${
                  isUser
                    ? 'bg-linear-to-br from-blue-600 to-blue-700 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
                }`}
              >
                {/* Message Header */}
                <div className='flex items-center gap-2 mb-2'>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      isUser ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-700'
                    }`}
                  >
                    {isUser ? (
                      <FiUser size={14} />
                    ) : (
                      <FiCpu
                        size={14}
                        className='text-blue-600 dark:text-blue-400'
                      />
                    )}
                  </div>
                  <span className='text-xs font-medium opacity-75'>
                    {isUser ? 'You' : 'AI Assistant'}
                  </span>
                </div>

                {/* Attachments */}
                {attachments.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='flex flex-wrap gap-2 mb-3'
                  >
                    {attachments.map((attachment) => (
                      <AttachmentPreview
                        key={attachment.id}
                        attachment={attachment}
                      />
                    ))}
                  </motion.div>
                )}

                {/* Text content */}
                {content && (
                  <div
                    className={`prose prose-sm max-w-none ${
                      isUser ? 'prose-invert' : 'dark:prose-invert'
                    }`}
                  >
                    {isUser ? (
                      <p className='whitespace-pre-wrap break-words m-0'>
                        {content}
                      </p>
                    ) : (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ className, children, ...props }) {
                            const match = /language-(\w+)/.exec(
                              className || ''
                            );
                            const isInline = !match;

                            return isInline ? (
                              <code
                                className='bg-gray-100 dark:bg-gray-900 px-1 py-0.5 rounded text-sm'
                                {...props}
                              >
                                {children}
                              </code>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {content}
                      </ReactMarkdown>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className='flex justify-start'
        >
          <div className='bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3'>
            <div className='flex items-center gap-3'>
              <div className='w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
                <FiCpu size={14} className='text-blue-600 dark:text-blue-400' />
              </div>
              <div className='flex gap-1'>
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                  className='w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full'
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                  className='w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full'
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                  className='w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full'
                />
              </div>
              <span className='text-sm text-gray-600 dark:text-gray-400'>
                Thinking...
              </span>
            </div>
          </div>
        </motion.div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
