'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ClearButton } from './ClearButton';
import { FileUploadWarning } from './FileUploadWarning';
import { MessageSkeleton } from '@/components/ui/SkeletonLoader';
import { parseSSEStream } from '@/lib/ai/streaming';
import { isImageType, attachmentToDataURL } from '@/lib/utils/file-upload';
import { APIMessage, Attachment, Message } from '@/lib/types/chat';
import { Profile } from '@/lib/types/profile';
import { useStreamingMessage } from '@/lib/hooks/useStreamingMessage';

interface ChatInterfaceProps {
  activeProfile: Profile | null;
}

export function ChatInterface({ activeProfile }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { debouncedUpdate, cleanup } = useStreamingMessage();

  // Apply client-side sliding window based on profile's chatMemory setting
  const applyWindow = useCallback(
    (msgs: Message[]): Message[] => {
      if (!activeProfile) return msgs;
      const maxMessages = activeProfile.chatMemory;
      if (msgs.length <= maxMessages) return msgs;
      return msgs.slice(-maxMessages);
    },
    [activeProfile]
  );

  /**
   * Convert Message to APIMessage format
   */
  const messageToAPIMessage = useCallback((msg: Message): APIMessage => {
    // Simple text message
    if (typeof msg.content === 'string') {
      return {
        role: msg.role,
        content: msg.content,
      };
    }

    // Message with attachments - build multimodal content array
    const contentParts: Array<
      | { type: 'text'; text: string }
      | {
          type: 'image_url';
          image_url: { url: string; detail?: 'low' | 'high' | 'auto' };
        }
    > = [];

    // Add text first (if present)
    if (msg.content.text) {
      contentParts.push({
        type: 'text',
        text: msg.content.text,
      });
    }

    // Add attachments
    for (const attachment of msg.content.attachments) {
      if (isImageType(attachment.type)) {
        // Add image
        contentParts.push({
          type: 'image_url',
          image_url: {
            url: attachmentToDataURL(attachment),
          },
        });
      } else {
        // For text files, decode and add as text content
        try {
          const decodedText = atob(attachment.data);
          contentParts.push({
            type: 'text',
            text: `[File: ${attachment.name}]\n\`\`\`\n${decodedText}\n\`\`\``,
          });
        } catch (error) {
          console.error('Failed to decode text file:', error);
          contentParts.push({
            type: 'text',
            text: `[Error reading file: ${attachment.name}]`,
          });
        }
      }
    }

    // Return the complete message with multimodal content
    return {
      role: msg.role,
      content: contentParts,
    };
  }, []);

  const handleSendMessage = useCallback(
    async (content: string, attachments?: Attachment[]) => {
      if (
        (!content.trim() && !attachments?.length) ||
        isLoading ||
        !activeProfile
      )
        return;

      // Cleanup any pending streaming updates
      cleanup();

      // Create user message
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content:
          attachments && attachments.length > 0
            ? { text: content.trim(), attachments }
            : content.trim(),
        timestamp: Date.now(),
      };

      setMessages((prev) => applyWindow([...prev, userMessage]));
      setError(null);
      setIsLoading(true);

      // Prepare messages for API
      const windowedMessages = applyWindow([...messages, userMessage]);
      const apiMessages = windowedMessages.map(messageToAPIMessage);

      // Create abort controller
      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiMessages,
            profile: activeProfile,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Request failed');
        }

        // Create assistant message
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Process stream with optimized updates
        let fullContent = '';
        let chunkCount = 0;

        for await (const chunk of parseSSEStream(response)) {
          if (chunk.done) break;

          fullContent += chunk.content;
          chunkCount++;

          // Update every 3 chunks or use debounced update
          // This significantly reduces re-renders
          const shouldUpdateImmediately = chunkCount % 3 === 0;

          debouncedUpdate(setMessages, fullContent, shouldUpdateImmediately);
        }

        // Final update with all content (immediate)
        debouncedUpdate(setMessages, fullContent, true);
      } catch (err) {
        cleanup();

        if (err instanceof Error) {
          if (err.name === 'AbortError') {
            setError('Request cancelled');
          } else {
            setError(err.message);
          }
        } else {
          setError('An unexpected error occurred');
        }

        // Remove empty assistant message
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
    },
    [
      activeProfile,
      applyWindow,
      cleanup,
      debouncedUpdate,
      isLoading,
      messageToAPIMessage,
      messages,
    ]
  );

  const handleClearConversation = useCallback(() => {
    cleanup();
    setMessages([]);
    setError(null);
  }, [cleanup]);

  const handleCancelRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    cleanup();
  }, [cleanup]);

  const handleEditMessage = useCallback(
    async (
      messageId: string,
      newContent: string,
      newAttachments: Attachment[],
      retry: boolean
    ) => {
      setMessages((prev) => {
        const messageIndex = prev.findIndex((m) => m.id === messageId);
        if (messageIndex === -1) return prev;

        const message = prev[messageIndex]!;
        const updatedMessages = [...prev];

        // Update the message
        updatedMessages[messageIndex] = {
          ...message,
          content:
            newAttachments.length > 0
              ? { text: newContent, attachments: newAttachments }
              : newContent,
        };

        // If it's a user message and retry is requested
        if (message.role === 'user' && retry) {
          // Remove all messages after this one
          const messagesToKeep = updatedMessages.slice(0, messageIndex + 1);

          // Trigger new request
          setTimeout(() => {
            handleSendMessage(
              newContent,
              newAttachments.length > 0 ? newAttachments : undefined
            );
          }, 100);

          return messagesToKeep;
        }

        return updatedMessages;
      });
    },
    [handleSendMessage]
  );

  const handleDeleteMessage = useCallback((messageId: string) => {
    setMessages((prev) => {
      const messageIndex = prev.findIndex((m) => m.id === messageId);
      if (messageIndex === -1) return prev;

      const message = prev[messageIndex]!;

      // If deleting a user message, also delete the following assistant response if it exists
      if (message.role === 'user' && messageIndex < prev.length - 1) {
        const nextMessage = prev[messageIndex + 1];
        if (nextMessage && nextMessage.role === 'assistant') {
          return prev.filter(
            (_, i) => i !== messageIndex && i !== messageIndex + 1
          );
        }
      }

      // If deleting an assistant message, also delete the preceding user message if it exists
      if (message.role === 'assistant' && messageIndex > 0) {
        const prevMessage = prev[messageIndex - 1];
        if (prevMessage && prevMessage.role === 'user') {
          return prev.filter(
            (_, i) => i !== messageIndex - 1 && i !== messageIndex
          );
        }
      }

      return prev.filter((_, i) => i !== messageIndex);
    });
  }, []);

  const handleRetryMessage = useCallback(
    (messageId: string) => {
      const message = messages.find((m) => m.id === messageId);
      if (!message || message.role !== 'user') return;

      const messageIndex = messages.findIndex((m) => m.id === messageId);

      // Remove this message and all following messages
      setMessages((prev) => prev.slice(0, messageIndex));

      // Retry the request
      const content =
        typeof message.content === 'string'
          ? message.content
          : message.content.text;
      const attachments =
        typeof message.content === 'object'
          ? message.content.attachments
          : undefined;

      setTimeout(() => {
        handleSendMessage(content, attachments);
      }, 100);
    },
    [messages, handleSendMessage]
  );

  if (!activeProfile) {
    return (
      <div className='flex-1 flex items-center justify-center'>
        <MessageSkeleton />
      </div>
    );
  }

  return (
    <div className='flex-1 flex flex-col max-w-7xl mx-auto w-full overflow-hidden'>
      {/* File Upload Warning - Scrolls with content */}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <FileUploadWarning />
        </motion.div>
      </AnimatePresence>

      {/* Messages Area - Scrollable */}
      <div className='flex-1 overflow-hidden'>
        <MessageList
          messages={messages}
          isLoading={isLoading}
          onEditMessage={handleEditMessage}
          onDeleteMessage={handleDeleteMessage}
          onRetryMessage={handleRetryMessage}
        />
      </div>

      {/* Error Message - Above Input */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className='mx-4 mb-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg shadow-sm'
          >
            <div className='flex items-start gap-2'>
              <span className='text-red-600 dark:text-red-400 text-lg'>⚠️</span>
              <p className='text-sm text-red-600 dark:text-red-400 flex-1'>
                {error}
              </p>
              <button
                onClick={() => setError(null)}
                className='text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors'
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area - Sticky at bottom (above footer) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className='sticky bottom-0 z-10 border-t border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg'
      >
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
      </motion.div>
    </div>
  );
}
