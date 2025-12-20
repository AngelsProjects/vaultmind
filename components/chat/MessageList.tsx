'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AttachmentPreview } from './AttachmentPreview';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ScrollToBottomButton } from './ScrollToBottomButton';
import { Message } from '@/lib/types/chatv2';
import { FiCpu, FiUser } from 'react-icons/fi';
import { useSmartScroll } from '@/lib/hooks/useSmartScroll';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const {
    containerRef,
    isAtBottom,
    shouldAutoScroll,
    scrollToBottom,
    handleScroll,
  } = useSmartScroll(messages, isLoading, {
    threshold: 150,
    smooth: true,
  });

  if (messages.length === 0 && !isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='h-full flex items-center justify-center p-8'
        data-message-list
      >
        <div className='text-center max-w-2xl'>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className='w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/50'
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
                className='flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700'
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
    <div className='h-full relative'>
      {/* Scrollable message container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className='h-full overflow-y-auto px-4 py-6 space-y-6 scroll-smooth'
        data-message-list
      >
        <AnimatePresence mode='popLayout'>
          {messages.map((message, index) => {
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
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`flex ${
                  isUser ? 'justify-end' : 'justify-start'
                } relative`}
                style={{ zIndex: messages.length - index }}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl overflow-hidden ${
                    isUser
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/20'
                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 shadow-sm'
                  }`}
                >
                  {/* Message Header */}
                  <div
                    className={`flex items-center gap-2 px-4 pt-3 pb-2 ${
                      isUser
                        ? 'bg-blue-700/30'
                        : 'bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        isUser
                          ? 'bg-white/20 backdrop-blur-sm'
                          : 'bg-gradient-to-br from-blue-500 to-purple-600'
                      }`}
                    >
                      {isUser ? (
                        <FiUser size={14} className='text-white' />
                      ) : (
                        <FiCpu size={14} className='text-white' />
                      )}
                    </div>
                    <span className='text-xs font-semibold opacity-90'>
                      {isUser ? 'You' : 'AI Assistant'}
                    </span>
                    <span className='text-xs opacity-50 ml-auto'>
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {/* Message Content */}
                  <div className='px-4 py-3'>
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
                      <div className='text-sm'>
                        {isUser ? (
                          <p className='whitespace-pre-wrap wrap-break-word leading-relaxed'>
                            {content}
                          </p>
                        ) : (
                          <MarkdownRenderer content={content} />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='flex justify-start'
          >
            <div className='bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center'>
                  <FiCpu size={14} className='text-white' />
                </div>
                <div className='flex gap-1'>
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ y: [0, -8, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.6,
                        delay: i * 0.2,
                      }}
                      className='w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full'
                    />
                  ))}
                </div>
                <span className='text-sm text-gray-600 dark:text-gray-400'>
                  {shouldAutoScroll
                    ? 'Thinking...'
                    : 'Thinking... (scroll paused)'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Scroll to bottom button */}
      <ScrollToBottomButton
        visible={!isAtBottom}
        onClick={scrollToBottom}
        unreadCount={isLoading && !shouldAutoScroll ? 1 : 0}
      />
    </div>
  );
}
