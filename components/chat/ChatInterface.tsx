'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ClearButton } from './ClearButton';
import { FileUploadWarning } from './FileUploadWarning';
import { MessageSkeleton } from '@/components/ui/SkeletonLoader';
import { parseSSEStream } from '@/lib/ai/streaming';
import { isImageType, attachmentToDataURL } from '@/lib/utils/file-upload';
import { APIMessage, Attachment, Message } from '@/lib/types/chatv2';
import { Profile } from '@/lib/types/profile';
import { getRandomPrompt } from '@/lib/constants/ai-test-prompts';

interface ChatInterfaceProps {
  activeProfile: Profile | null;
}

export function ChatInterface({ activeProfile }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Apply client-side sliding window based on profile's chatMemory setting
  const applyWindow = (msgs: Message[]): Message[] => {
    if (!activeProfile) return msgs;
    const maxMessages = activeProfile.chatMemory;
    if (msgs.length <= maxMessages) return msgs;
    return msgs.slice(-maxMessages);
  };

  /**
   * Convert Message to APIMessage format
   */
  const messageToAPIMessage = (msg: Message): APIMessage => {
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
  };

  const handleSendMessage = async (
    content: string,
    attachments?: Attachment[]
  ) => {
    if (
      (!content.trim() && !attachments?.length) ||
      isLoading ||
      !activeProfile
    )
      return;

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
          profile: activeProfile, // Send active profile to API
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

      // Process stream
      let fullContent = '';

      for await (const chunk of parseSSEStream(response)) {
        if (chunk.done) break;

        fullContent += chunk.content;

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

  if (!activeProfile) {
    return (
      <div className='flex-1 flex items-center justify-center'>
        <MessageSkeleton />
      </div>
    );
  }

  return (
    <div className='flex-1 flex flex-col max-w-7xl mx-auto w-full'>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <FileUploadWarning />
        </motion.div>
      </AnimatePresence>

      <div className='flex-1 overflow-hidden'>
        <MessageList messages={messages} isLoading={isLoading} />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className='mx-4 mb-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg'
          >
            <div className='flex items-start gap-2'>
              <span className='text-red-600 dark:text-red-400 text-lg'>⚠️</span>
              <p className='text-sm text-red-600 dark:text-red-400 flex-1'>
                {error}
              </p>
              <button
                onClick={() => setError(null)}
                className='text-red-400 hover:text-red-600 dark:hover:text-red-300'
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className='border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 backdrop-blur-lg bg-opacity-90 dark:bg-opacity-90'>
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
          <button
            onClick={() => {
              const testPrompt = getRandomPrompt();
              handleSendMessage(testPrompt);
            }}
            disabled={isLoading}
            className='px-3 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed'
            title='Send random test prompt'
          >
            Test AI
          </button>
        </div>
      </div>
    </div>
  );
}
