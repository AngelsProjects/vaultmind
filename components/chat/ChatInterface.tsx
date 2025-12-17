'use client';

import { FileUploadWarning } from './FileUploadWarning';
import { useState, useRef } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ClearButton } from './ClearButton';
import { parseSSEStream } from '@/lib/ai/streaming';
import { isImageType, attachmentToDataURL } from '@/lib/utils/file-upload';
import { APIMessage, Attachment, Message } from '@/lib/types/chatv2';

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Apply client-side sliding window (12 messages to match Chat Memory setting)
  const applyWindow = (msgs: Message[]): Message[] => {
    const MAX_MESSAGES = 12;
    if (msgs.length <= MAX_MESSAGES) return msgs;
    return msgs.slice(-MAX_MESSAGES);
  };

  /**
   * Convert Message to APIMessage format
   */
  const messageToAPIMessage = (msg: Message): APIMessage => {
    if (typeof msg.content === 'string') {
      return {
        role: msg.role,
        content: msg.content,
      };
    }

    // Handle attachments
    const contentParts: Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string } }
    > = [];

    // Add text if present
    if (msg.content.text) {
      contentParts.push({ type: 'text', text: msg.content.text });
    }

    // Add attachments
    msg.content.attachments.forEach((attachment) => {
      if (isImageType(attachment.type)) {
        contentParts.push({
          type: 'image_url',
          image_url: {
            url: attachmentToDataURL(attachment),
          },
        });
      } else {
        // For text files, include content as text
        try {
          const text = atob(attachment.data);
          contentParts.push({
            type: 'text',
            text: `File: ${attachment.name}\n\`\`\`\n${text}\n\`\`\``,
          });
        } catch (error) {
          console.error('Failed to decode text file:', error);
        }
      }
    });

    return {
      role: msg.role,
      content: contentParts,
    };
  };

  const handleSendMessage = async (
    content: string,
    attachments?: Attachment[]
  ) => {
    if ((!content.trim() && !attachments?.length) || isLoading) return;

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
        body: JSON.stringify({ messages: apiMessages }),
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

  return (
    <div className='flex-1 flex flex-col max-w-5xl mx-auto w-full'>
      <FileUploadWarning />
      <div className='flex-1 overflow-hidden'>
        <MessageList messages={messages} isLoading={isLoading} />
      </div>

      {error && (
        <div className='px-4 py-2 bg-red-50 dark:bg-red-900/20 border-t border-red-200 dark:border-red-800'>
          <p className='text-sm text-red-600 dark:text-red-400'>⚠️ {error}</p>
        </div>
      )}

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
